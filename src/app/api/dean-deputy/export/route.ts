import { getTranslations } from 'next-intl/server';
import { type NextRequest } from 'next/server';
import { constants } from 'node:http2';

import {
  getDeputyDeanGroups,
  getDeputyDeanDepartmentStatistics,
  getDeputyDeanOtherDepartmentStatistics,
  getDeputyDeanSheetMarks,
} from '@/actions/dean-deputy.actions';
import { loadStatisticsSearchParams } from '@/app/[locale]/(private)/module/dean-deputy/search-params';
import { filterStatisticsBySemester } from '@/app/[locale]/(private)/module/dean-deputy/utils/filter-statistics-by-semester';
import { groupSheetMarks } from '@/app/[locale]/(private)/module/dean-deputy/utils/group-sheet-marks';
import { DEFAULT_LOCALE, LOCALE } from '@/i18n/routing';
import { createCsvResponse } from '@/lib/csv-response';
import { parseAsId } from '@/lib/search-params';

export async function GET(request: NextRequest) {
  if (process.env.APP_ENV !== 'development') {
    return new Response(null, { status: constants.HTTP_STATUS_NOT_FOUND });
  }

  const params = request.nextUrl.searchParams;
  const locale = params.get('locale') === LOCALE.EN ? LOCALE.EN : DEFAULT_LOCALE;
  const t = await getTranslations({ locale, namespace: 'private.dean-deputy' });

  switch (params.get('report')) {
    case 'groups': {
      const groups = await getDeputyDeanGroups();
      if (!groups) {
        return new Response(null, { status: constants.HTTP_STATUS_FORBIDDEN });
      }
      const department = params.get('department');
      const course = params.get('course');
      const filtered = groups.filter(
        (row) =>
          (department === null || row.department === department) && (course === null || String(row.course) === course),
      );
      return createCsvResponse(
        [
          [t('columns.course'), t('columns.group'), t('columns.department'), t('columns.curator')],
          ...filtered.map((row) => [row.course, row.group.name, row.department, row.curator]),
        ],
        'groups.csv',
      );
    }
    case 'statistics': {
      const departmentId = parseAsId.parse(params.get('departmentId') ?? '');
      if (!departmentId) {
        return new Response(null, { status: constants.HTTP_STATUS_BAD_REQUEST });
      }
      const outward = params.get('outward') === 'true';
      const { semester } = loadStatisticsSearchParams(params);
      const items = outward
        ? await getDeputyDeanOtherDepartmentStatistics(departmentId)
        : await getDeputyDeanDepartmentStatistics(departmentId);
      const { rows: filtered } = filterStatisticsBySemester(items, semester);
      return createCsvResponse(
        [
          [
            t('columns.discipline'),
            t('columns.semester'),
            t('columns.group'),
            t(outward ? 'columns.recipientDepartment' : 'columns.teachingDepartment'),
            t('columns.employee'),
            t('columns.markCount'),
          ],
          ...filtered.map((row) => [
            row.discipline.name,
            row.semester,
            row.group.name,
            outward ? row.recipientDepartment : row.teachingDepartment.name,
            row.lecturers,
            row.markCount,
          ]),
        ],
        'statistics.csv',
      );
    }
    case 'marks': {
      const monitoringId = parseAsId.parse(params.get('monitoringId') ?? '');
      if (!monitoringId) {
        return new Response(null, { status: constants.HTTP_STATUS_BAD_REQUEST });
      }
      const { rows, columns } = groupSheetMarks(await getDeputyDeanSheetMarks(monitoringId));
      return createCsvResponse(
        [[t('columns.student'), ...columns, t('total')], ...rows.map((row) => [row.student, ...row.values, row.total])],
        'marks.csv',
      );
    }
    default:
      return new Response(null, { status: constants.HTTP_STATUS_BAD_REQUEST });
  }
}
