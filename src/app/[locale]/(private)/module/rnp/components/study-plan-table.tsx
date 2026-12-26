'use client';

import { useFormatter, useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { type StudyPlanCycle, type StudyPlanGroup, type StudyPlanView } from '@/types/models/study-plan';

import { getStudyPlanView, type StudyPlanTableValue } from '../utils/get-study-plan-view';

interface Props {
  cycles: StudyPlanCycle[];
  view: StudyPlanView;
  group?: StudyPlanGroup;
}

const groupHeadingClass = 'text-center [&>span]:justify-center';

export const StudyPlanTable = ({ cycles, view, group }: Props) => {
  const t = useTranslations('private.rnp');
  const format = useFormatter();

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

  const { columns, cycles: visibleCycles } = getStudyPlanView(cycles, view, group?.course);
  if (!visibleCycles.length) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>;
  }

  const semesterView = view === 'semesters';
  const headerRows = semesterView ? 3 : 2;
  const semesterColumns = semesterView ? Map.groupBy(columns, ({ semester }) => semester) : null;
  const detailColumns = view === 'hours' ? columns.filter(({ key }) => key !== 'independentWork') : columns;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead scope="col" rowSpan={headerRows}>
            {t('columns.number')}
          </TableHead>
          <TableHead scope="col" rowSpan={headerRows} className="min-w-48">
            {t(view === 'hours' ? 'columns.discipline' : 'columns.creditModules')}
          </TableHead>
          <TableHead scope="col" rowSpan={headerRows} className="min-w-36">
            {t('columns.department')}
          </TableHead>
          {view === 'hours' ? (
            <>
              <TableHead scope="colgroup" colSpan={2} className={groupHeadingClass}>
                {t('headers.workload')}
              </TableHead>
              <TableHead scope="colgroup" colSpan={detailColumns.length - 2} className={groupHeadingClass}>
                {t('headers.classroom')}
              </TableHead>
              <TableHead scope="col" rowSpan={headerRows}>
                {t('columns.independentWork')}
              </TableHead>
            </>
          ) : (
            <TableHead scope="colgroup" colSpan={columns.length} className={groupHeadingClass}>
              {semesterView ? (
                <span>
                  {group?.course ? t('headers.course', { course: group.course }) : t('headers.semesterHours')}
                  {group && <span className="block">{group.name}</span>}
                </span>
              ) : (
                t('headers.assessments')
              )}
            </TableHead>
          )}
        </TableRow>
        {semesterColumns && (
          <TableRow>
            {[...semesterColumns].map(
              ([semester, entries]) =>
                semester !== undefined && (
                  <TableHead key={semester} scope="colgroup" colSpan={entries.length} className={groupHeadingClass}>
                    <span>
                      {t('headers.semester', { semester })}
                      <span className="block normal-case">{t('headers.semesterWeeks')}</span>
                    </span>
                  </TableHead>
                ),
            )}
          </TableRow>
        )}
        <TableRow>
          {detailColumns.map(({ key, label }) => (
            <TableHead key={key} scope="col">
              {t(`columns.${label}`)}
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
