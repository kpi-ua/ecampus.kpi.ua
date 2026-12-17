import { type SearchParams } from 'nuqs/server';

import { getDeansOfficeReport } from '@/actions/deans-office.actions';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';

import { AttestationFilters } from '../components/attestation-filters';
import { ExportButton } from '../components/export-button';
import { REPORT_COLUMNS } from '../constants';
import { loadDeansOfficeFilters } from '../load-filters';

export default async function ReportsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { options, t, semester, periodTypeId } = await loadDeansOfficeFilters(searchParams);
  if (!options.faculties.length) {
    return <Paragraph>{t('noFaculty')}</Paragraph>;
  }
  const rows = periodTypeId ? await getDeansOfficeReport(semester, periodTypeId) : [];

  return (
    <>
      <div className="flex w-full flex-wrap items-end gap-x-4 gap-y-3">
        <div className="grid min-w-0 grid-cols-2 items-end gap-4 max-sm:w-full">
          <AttestationFilters semester={semester} periodTypeId={periodTypeId} periodTypes={options.periodTypes} />
        </div>
        <Show when={rows.length > 0}>
          <div className="ml-auto shrink-0">
            <ExportButton kind="reports" label={t('export')} query={{ semester, periodTypeId }} />
          </div>
        </Show>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {REPORT_COLUMNS.map(([key, label]) => (
              <TableHead key={key}>{t(label)}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <Show
            when={rows.length > 0}
            fallback={<TableEmptyRow colSpan={REPORT_COLUMNS.length}>{t('empty')}</TableEmptyRow>}
          >
            {rows.map((row) => (
              <TableRow key={`${row.course}-${row.educationLevel}`}>
                {REPORT_COLUMNS.map(([key]) => (
                  <TableCell key={key}>{row[key]}</TableCell>
                ))}
              </TableRow>
            ))}
          </Show>
        </TableBody>
      </Table>
    </>
  );
}
