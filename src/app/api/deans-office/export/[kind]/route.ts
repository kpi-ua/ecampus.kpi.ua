import { getTranslations } from 'next-intl/server';
import { type NextRequest } from 'next/server';
import qs from 'query-string';

import { GROUP_COLUMNS, REPORT_COLUMNS, INTL_NAMESPACE } from '@/app/[locale]/(private)/module/deans-office/constants';
import { loadDeansOfficeSearchParams } from '@/app/[locale]/(private)/module/deans-office/search-params';
import { getReportCells } from '@/app/[locale]/(private)/module/deans-office/utils/get-report-cells';
import { DEFAULT_LOCALE, LOCALE } from '@/i18n/routing';
import { campusFetch } from '@/lib/client';
import { createCsvResponse } from '@/lib/csv-response';
import { formatDate } from '@/lib/utils';
import { type DeansOfficeGroupCount, type DeansOfficeReportRow } from '@/types/models/deans-office';
import { type EntityIdName } from '@/types/models/entity-id-name';

export async function GET(request: NextRequest, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  const query = request.nextUrl.searchParams;
  const { facultyId, groupId, semester, periodTypeId } = loadDeansOfficeSearchParams(query);
  const locale = query.get('locale') === LOCALE.EN ? LOCALE.EN : DEFAULT_LOCALE;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  const tEnums = await getTranslations({ locale, namespace: 'global.enums' });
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
        ? exportCsv<EntityIdName>(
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
        GROUP_COLUMNS.map(([, label]) => t(label)),
        (row) => GROUP_COLUMNS.map(([key]) => row[key]),
      );

    case 'reports':
      return (semester === 1 || semester === 2) && periodTypeId
        ? exportCsv<DeansOfficeReportRow>(
            qs.stringifyUrl(
              { url: '/deans-office/reports', query: { facultyId, semester, periodTypeId } },
              { skipNull: true },
            ),
            REPORT_COLUMNS.map(([, label]) => t(label)),
            (row) => getReportCells(row, tEnums).map(({ value }) => value),
          )
        : badRequest();

    default:
      return badRequest();
  }
}
