import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { type StudyPlanEntry } from '@/types/models/study-plan';

interface Props {
  children: ReactNode;
  cycles: { id: number; name: string; rows: { entry: StudyPlanEntry; cells: ReactNode[] }[] }[];
  columnCount: number;
}

export const studyPlanGroupHeadingClass = 'text-center [&>span]:justify-center';
export const studyPlanHourColumns = ['classroomHours', 'lecture', 'practice', 'laboratory'] as const;

export const StudyPlanIdentityHeaders = ({ rowSpan }: { rowSpan: number }) => {
  const t = useTranslations('private.rnp.columns');
  return (
    <>
      <TableHead scope="col" rowSpan={rowSpan}>
        {t('number')}
      </TableHead>
      <TableHead scope="col" rowSpan={rowSpan} className="min-w-48">
        {t('discipline')}
      </TableHead>
      <TableHead scope="col" rowSpan={rowSpan} className="min-w-36">
        {t('department')}
      </TableHead>
    </>
  );
};

export const StudyPlanTable = ({ children, cycles, columnCount }: Props) => {
  const t = useTranslations('private.rnp');
  const visibleCycles = cycles.filter(({ rows }) => rows.length > 0);
  if (visibleCycles.length === 0) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>;
  }

  let rowNumber = 0;
  return (
    <Table>
      <TableHeader>{children}</TableHeader>
      {visibleCycles.map(({ id, name, rows }) => (
        <TableBody key={id}>
          <TableRow>
            <th scope="rowgroup" colSpan={columnCount + 3} className="bg-muted px-4 py-2 text-left font-semibold">
              {name}
            </th>
          </TableRow>
          {rows.map(({ entry, cells }) => (
            <TableRow key={entry.id}>
              <TableCell>{++rowNumber}</TableCell>
              <TableCell>{entry.name}</TableCell>
              <TableCell>{entry.department.name}</TableCell>
              {cells.map((cell, index) => (
                <TableCell key={index} className="whitespace-nowrap tabular-nums">
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      ))}
    </Table>
  );
};
