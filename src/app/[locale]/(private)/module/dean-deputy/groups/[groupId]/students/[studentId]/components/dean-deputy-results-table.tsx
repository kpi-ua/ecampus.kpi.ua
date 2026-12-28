import { getTranslations } from 'next-intl/server';

import { EXAM_RESULT_COLUMNS } from '@/app/[locale]/(private)/module/dean-deputy/constants';
import { DeputyDeanExamResult } from '@/app/[locale]/(private)/module/dean-deputy/types';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDateOrPlaceholder } from '@/lib/utils';
import { ExaminationMarkStatus } from '@/types/enums/examination-mark-status';
import { ExaminationSheetStatus } from '@/types/enums/examination-sheet-status';

interface Props {
  results: DeputyDeanExamResult[];
}

export const DeputyDeanResultsTable = async ({ results }: Props) => {
  const t = await getTranslations('private.dean-deputy');
  const markLabels = {
    [ExaminationMarkStatus.Missing]: '',
    [ExaminationMarkStatus.NotAdmitted]: t('values.not-admitted'),
    [ExaminationMarkStatus.NotGraded]: t('values.not-graded'),
  };
  const statusLabels = {
    [ExaminationSheetStatus.Submitted]: t('values.submitted'),
    [ExaminationSheetStatus.Closed]: t('values.closed'),
    [ExaminationSheetStatus.Pending]: t('values.pending'),
    [ExaminationSheetStatus.Editing]: t('values.editing'),
  };
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {EXAM_RESULT_COLUMNS.map((column) => (
            <TableHead key={column}>{t(`columns.${column}`)}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {results.map((row, index) => (
          <TableRow key={`${row.discipline}-${row.part}-${row.eventDate}-${index}`}>
            <TableCell>
              <details>
                <summary className="cursor-pointer">{row.discipline}</summary>
                <dl className="mt-2 space-y-1 text-sm text-muted-foreground">
                  <div>
                    <dt className="inline">{t('columns.part')} </dt>
                    <dd className="inline">{[0, 1, 2].includes(row.part) ? t(`values.part-${row.part}`) : row.part}</dd>
                  </div>
                  <div>
                    <dt className="inline">{t('columns.examStatus')} </dt>
                    <dd className="inline">{statusLabels[row.status]}</dd>
                  </div>
                  <div>
                    <dt className="inline">{t('columns.opensAt')} </dt>
                    <dd className="inline">{formatDateOrPlaceholder(row.opensAt, 'YYYY-MM-DD')}</dd>
                  </div>
                  <div>
                    <dt className="inline">{t('columns.closesAt')} </dt>
                    <dd className="inline">{formatDateOrPlaceholder(row.closesAt, 'YYYY-MM-DD')}</dd>
                  </div>
                </dl>
              </details>
            </TableCell>
            <TableCell>{row.controlForm}</TableCell>
            <TableCell>{row.examiner}</TableCell>
            <TableCell>{formatDateOrPlaceholder(row.eventDate, 'YYYY-MM-DD')}</TableCell>
            <TableCell>
              {row.markStatus === ExaminationMarkStatus.Graded ? row.mark : markLabels[row.markStatus] || EMPTY_VALUE}{' '}
              {row.nationalScale}
            </TableCell>
          </TableRow>
        ))}
        <Show when={!results.length}>
          <TableEmptyRow colSpan={EXAM_RESULT_COLUMNS.length}>
            <Paragraph className="my-0 py-10 text-center text-sm text-muted-foreground">{t('noResults')}</Paragraph>
          </TableEmptyRow>
        </Show>
      </TableBody>
    </Table>
  );
};
