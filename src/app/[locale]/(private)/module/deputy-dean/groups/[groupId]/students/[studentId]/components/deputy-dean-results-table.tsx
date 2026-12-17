import { getTranslations } from 'next-intl/server';

import { DeputyDeanExamStatus, DeputyDeanMarkStatus } from '@/app/[locale]/(private)/module/deputy-dean/constants';
import { DeputyDeanExamResult } from '@/app/[locale]/(private)/module/deputy-dean/types';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';

interface Props {
  results: DeputyDeanExamResult[];
}

export const DeputyDeanResultsTable = async ({ results }: Props) => {
  const t = await getTranslations('private.deputy-dean');
  const markLabels = {
    [DeputyDeanMarkStatus.Missing]: '',
    [DeputyDeanMarkStatus.NotAdmitted]: t('values.not-admitted'),
    [DeputyDeanMarkStatus.NotGraded]: t('values.not-graded'),
  };
  const statusLabels = {
    [DeputyDeanExamStatus.Submitted]: t('values.submitted'),
    [DeputyDeanExamStatus.Closed]: t('values.closed'),
    [DeputyDeanExamStatus.Pending]: t('values.pending'),
    [DeputyDeanExamStatus.Editing]: t('values.editing'),
  };
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {(['discipline', 'controlForm', 'examiner', 'eventDate', 'mark'] as const).map((column) => (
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
                    <dd className="inline">{formatDate(row.opensAt) || EMPTY_VALUE}</dd>
                  </div>
                  <div>
                    <dt className="inline">{t('columns.closesAt')} </dt>
                    <dd className="inline">{formatDate(row.closesAt) || EMPTY_VALUE}</dd>
                  </div>
                </dl>
              </details>
            </TableCell>
            <TableCell>{row.controlForm}</TableCell>
            <TableCell>{row.examiner}</TableCell>
            <TableCell>{formatDate(row.eventDate) || EMPTY_VALUE}</TableCell>
            <TableCell>
              {row.markStatus === DeputyDeanMarkStatus.Graded ? row.mark : markLabels[row.markStatus] || EMPTY_VALUE}{' '}
              {row.nationalScale}
            </TableCell>
          </TableRow>
        ))}
        <Show when={!results.length}>
          <TableEmptyRow colSpan={5}>
            <Paragraph className="my-0 py-10 text-center text-sm text-muted-foreground">{t('noResults')}</Paragraph>
          </TableEmptyRow>
        </Show>
      </TableBody>
    </Table>
  );
};
