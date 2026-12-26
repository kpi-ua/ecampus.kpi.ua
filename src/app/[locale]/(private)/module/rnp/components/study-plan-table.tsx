import { getFormatter, getTranslations } from 'next-intl/server';

import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { type StudyPlanCycle, type StudyPlanView } from '@/types/models/study-plan';

import { getStudyPlanView, type StudyPlanTableValue } from '../utils/get-study-plan-view';

interface Props {
  cycles: StudyPlanCycle[];
  view: StudyPlanView;
}

export const StudyPlanTable = async ({ cycles, view }: Props) => {
  const [t, format] = await Promise.all([getTranslations('private.rnp'), getFormatter()]);

  const formatCell = (value: StudyPlanTableValue) => {
    if (Array.isArray(value)) {
      return (
        value
          .map(({ semester, count, differentiated }) => {
            if (differentiated) {
              return t('differentiatedTest', { semester });
            }
            return count > 1 ? `${format.number(semester)} (${format.number(count)})` : format.number(semester);
          })
          .join(', ') || '—'
      );
    }
    return value ? format.number(value) : '—';
  };

  const { columns, cycles: visibleCycles } = getStudyPlanView(cycles, view);
  if (!visibleCycles.length) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">№</TableHead>
          <TableHead scope="col" className="min-w-48">
            {t('columns.discipline')}
          </TableHead>
          <TableHead scope="col" className="min-w-36">
            {t('columns.department')}
          </TableHead>
          {columns.map(({ key, label, semester }) => (
            <TableHead key={key} scope="col">
              {semester === undefined
                ? t(`columns.${label}`)
                : t('semesterColumn', { semester, hours: t(`columns.${label}`) })}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      {visibleCycles.map((cycle) => (
        <TableBody key={cycle.id}>
          <TableRow>
            <th scope="rowgroup" colSpan={columns.length + 3} className="bg-muted px-4 py-2 text-left font-semibold">
              {cycle.name}
            </th>
          </TableRow>
          {cycle.rows.map(({ discipline, number }) => (
            <TableRow key={discipline.id}>
              <TableCell>{number}</TableCell>
              <TableCell>{discipline.name}</TableCell>
              <TableCell>{discipline.department.name}</TableCell>
              {columns.map(({ key, value }) => (
                <TableCell key={key} className="whitespace-nowrap tabular-nums">
                  {formatCell(value(discipline))}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      ))}
    </Table>
  );
};
