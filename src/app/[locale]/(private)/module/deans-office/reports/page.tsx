import { getTranslations } from 'next-intl/server';
import { type SearchParams } from 'nuqs/server';

import { getDeansOfficeReport } from '@/actions/deans-office.actions';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';

import { AttestationFilters } from '../components/attestation-filters';
import { ExportButton } from '../components/export-button';
import { OfficeEmptyRow } from '../components/office-empty-row';
import { OfficeSummary } from '../components/office-summary';
import { REPORT_COLUMNS } from '../constants';
import { loadDeansOfficeFilters } from '../load-filters';
import { getReportCells } from '../utils/get-report-cells';

export default async function ReportsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { options, t, semester, periodTypeId } = await loadDeansOfficeFilters(searchParams);
  if (!options.faculties.length) {
    return <Paragraph>{t('noFaculty')}</Paragraph>;
  }
  const tEnums = await getTranslations('global.enums');
  const rows = periodTypeId ? await getDeansOfficeReport(semester, periodTypeId) : [];

  return (
    <>
      <OfficeSummary title={t('reports')} faculties={options.faculties}>
        {rows.length > 0 && (
          <ExportButton
            key={[semester, periodTypeId].join('-')}
            kind="reports"
            label={t('export')}
            query={{ semester, periodTypeId }}
          />
        )}
      </OfficeSummary>
      <div className="grid gap-4 sm:max-w-md sm:grid-cols-2">
        <AttestationFilters semester={semester} periodTypeId={periodTypeId} periodTypes={options.periodTypes} />
      </div>
      <Table className="[&_td]:py-[17px] [&_th]:h-10">
        <TableHeader>
          <TableRow>
            {REPORT_COLUMNS.map(([key, label]) => (
              <TableHead key={key} className="text-right first:text-left nth-2:text-left">
                {t(label)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <Show
            when={rows.length > 0}
            fallback={
              <OfficeEmptyRow colSpan={REPORT_COLUMNS.length} title={t('noReport')} description={t('noReportHint')} />
            }
          >
            {rows.map((row) => (
              <TableRow key={`${row.course}-${row.educationLevel}-${row.masterProgramType}`}>
                {getReportCells(row, tEnums).map(({ key, value }) => (
                  <TableCell key={key} className="text-start">
                    {value}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </Show>
        </TableBody>
      </Table>
      <Paragraph className="my-0 text-sm text-muted-foreground">{t('legend')}</Paragraph>
    </>
  );
}
