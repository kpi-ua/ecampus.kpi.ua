'use client';

import { useFormatter, useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  type StudyPlanAssessment,
  type StudyPlanCycle,
  type StudyPlanGroup,
  type StudyPlanView,
} from '@/types/models/study-plan';

interface Props {
  cycles: StudyPlanCycle[];
  view: StudyPlanView;
  group?: StudyPlanGroup;
  semesters: number[];
}

const hourKeys = ['classroomHours', 'lecture', 'practice', 'laboratory'] as const;
const assessmentColumns = [
  ['exam', ['Exam']],
  ['test', ['Pass', 'GradedPass']],
  ['moduleTests', ['ModuleTest']],
  ['courseProject', ['CourseProject']],
  ['courseWork', ['CourseWork']],
  ['calculationWorks', ['CalculationWork']],
  ['homeWorks', ['HomeWork']],
  ['reviews', ['Review']],
] as const;

const workloadKeys = ['credits', 'totalHours', ...hourKeys, 'independentWork'] as const;

const groupHeadingClass = 'text-center [&>span]:justify-center';

export const StudyPlanTable = ({ cycles, view, group, semesters }: Props) => {
  const t = useTranslations('private.rnp');
  const format = useFormatter();

  const formatCell = (value: number | StudyPlanAssessment[] | undefined) => {
    if (Array.isArray(value)) {
      return (
        value
          .map(({ semester, count, kind }) => {
            if (kind === 'GradedPass') {
              return t('differentiatedTest', { semester });
            }
            return count > 1 ? `${format.number(semester)} (${format.number(count)})` : format.number(semester);
          })
          .join(', ') || '—'
      );
    }
    return value ? format.number(value) : '—';
  };

  const semesterView = view === 'semesters';
  const headerRows = semesterView ? 3 : 2;
  const columns =
    view === 'hours' ? workloadKeys : view === 'controls' ? assessmentColumns.map(([key]) => key) : hourKeys;
  const columnCount = semesterView ? semesters.length * hourKeys.length : columns.length;
  const headings = semesterView
    ? semesters.flatMap((semester) => hourKeys.map((label) => ({ key: `${semester}-${label}`, label })))
    : columns.map((label) => ({ key: label, label }));

  const visibleCycles = cycles
    .map((cycle) => {
      const rows =
        view === 'hours'
          ? cycle.moduleWorkloads.map((entry) => ({
              entry,
              values: workloadKeys.map((key) => entry.workload[key]),
            }))
          : view === 'controls'
            ? cycle.disciplineAssessments.map((entry) => ({
                entry,
                values: assessmentColumns.map(([, kinds]) =>
                  entry.assessments.filter(({ kind }) => kinds.some((option) => option === kind)),
                ),
              }))
            : cycle.disciplineSemesterHours.map((entry) => ({
                entry,
                values: semesters.flatMap((semester) => hourKeys.map((key) => entry.hoursBySemester[semester]?.[key])),
              }));
      return { id: cycle.id, name: cycle.name, rows };
    })
    .filter(({ rows }) => rows.length > 0);

  if (!visibleCycles.length) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>;
  }

  let rowNumber = 0;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead scope="col" rowSpan={headerRows}>
            {t('columns.number')}
          </TableHead>
          <TableHead scope="col" rowSpan={headerRows} className="min-w-48">
            {t('columns.discipline')}
          </TableHead>
          <TableHead scope="col" rowSpan={headerRows} className="min-w-36">
            {t('columns.department')}
          </TableHead>
          {view === 'hours' ? (
            <>
              <TableHead scope="colgroup" colSpan={2} className={groupHeadingClass}>
                {t('headers.workload')}
              </TableHead>
              <TableHead scope="colgroup" colSpan={hourKeys.length} className={groupHeadingClass}>
                {t('headers.classroom')}
              </TableHead>
              <TableHead scope="col" rowSpan={headerRows}>
                {t('columns.independentWork')}
              </TableHead>
            </>
          ) : (
            <TableHead scope="colgroup" colSpan={columnCount} className={groupHeadingClass}>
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
        {semesterView && (
          <TableRow>
            {semesters.map((semester) => (
              <TableHead key={semester} scope="colgroup" colSpan={hourKeys.length} className={groupHeadingClass}>
                <span>
                  {t('headers.semester', { semester })}
                  <span className="block normal-case">{t('headers.semesterWeeks')}</span>
                </span>
              </TableHead>
            ))}
          </TableRow>
        )}
        <TableRow>
          {(view === 'hours' ? headings.slice(0, -1) : headings).map(({ key, label }) => (
            <TableHead key={key} scope="col">
              {t(`columns.${label}`)}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      {visibleCycles.map((cycle) => (
        <TableBody key={cycle.id}>
          <TableRow>
            <th scope="rowgroup" colSpan={columnCount + 3} className="bg-muted px-4 py-2 text-left font-semibold">
              {cycle.name}
            </th>
          </TableRow>
          {cycle.rows.map(({ entry, values }) => (
            <TableRow key={entry.id}>
              <TableCell>{++rowNumber}</TableCell>
              <TableCell>{entry.name}</TableCell>
              <TableCell>{entry.department.name}</TableCell>
              {values.map((value, index) => (
                <TableCell key={headings[index].key} className="whitespace-nowrap tabular-nums">
                  {formatCell(value)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      ))}
    </Table>
  );
};
