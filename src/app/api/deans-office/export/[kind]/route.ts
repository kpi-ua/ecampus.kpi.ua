import { getTranslations } from 'next-intl/server';
import { type NextRequest } from 'next/server';
import qs from 'query-string';

import { loadDeansOfficeSearchParams } from '@/app/[locale]/(private)/module/deans-office/search-params';
import { DEFAULT_LOCALE, LOCALE } from '@/i18n/routing';
import { campusFetch } from '@/lib/client';
import { createCsvResponse } from '@/lib/csv-response';
import { formatDate } from '@/lib/utils';
import {
  type DeansOfficeGroupCount,
  type DeansOfficeOption,
  type DeansOfficeReportRow,
} from '@/types/models/deans-office';

export async function GET(request: NextRequest, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  const query = request.nextUrl.searchParams;
  const { facultyId, groupId, semester, periodTypeId } = loadDeansOfficeSearchParams(query);
  const locale = query.get('locale') === LOCALE.EN ? LOCALE.EN : DEFAULT_LOCALE;
  const t = await getTranslations({ locale, namespace: 'private.deans-office' });
  const filename = `deans-office-${kind}-${formatDate(new Date())}.csv`;

  const badRequest = () => new Response(null, { status: 400 });

  const exportCsv = async <T>(url: string, headers: string[], toRow: (item: T) => (string | number | null)[]) => {
    const response = await campusFetch<T[]>(url);
    return response.ok
      ? createCsvResponse([headers, ...(await response.json()).map(toRow)], filename)
      : new Response(null, { status: response.status });
  };

  switch (kind) {
    case 'roster':
      return groupId
        ? exportCsv<DeansOfficeOption>(
            qs.stringifyUrl(
              { url: `/deans-office/groups/${groupId}/students`, query: { facultyId } },
              { skipNull: true },
            ),
            [t('student')],
            (student) => [student.name],
          )
        : badRequest();

    case 'groups':
      return exportCsv<DeansOfficeGroupCount>(
        '/deans-office/group-counts',
        [t('department'), t('course'), t('group'), t('studentCount')],
        (group) => [group.department, group.course, group.groupName, group.studentCount],
      );

    case 'reports':
      return (semester === 1 || semester === 2) && periodTypeId
        ? exportCsv<DeansOfficeReportRow>(
            qs.stringifyUrl(
              { url: '/deans-office/reports', query: { facultyId, semester, periodTypeId } },
              { skipNull: true },
            ),
            [
              t('course'),
              t('educationLevel'),
              t('groupCount'),
              t('studentCount'),
              t('attested'),
              t('notAttested'),
              t('threeOrMoreFailures'),
              t('oneOrTwoFailures'),
            ],
            (row) => [
              row.course,
              row.educationLevel,
              row.groupCount,
              row.studentCount,
              row.attestedCount,
              row.notAttestedCount,
              row.threeOrMoreFailuresCount,
              row.oneOrTwoFailuresCount,
            ],
          )
        : badRequest();

    default:
      return badRequest();
  }
}
