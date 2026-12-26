import { getFormatter, getTranslations } from 'next-intl/server';
import { type ReactNode } from 'react';

import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { type StudyPlanDetails, type StudyPlanDiscipline } from '@/types/models/study-plan';

import { type studyPlanViews } from '../search-params';

const hourKeys = ['classroomHours', 'lecture', 'practice', 'laboratory'] as const;
const controlKeys = [
  'exam',
  'test',
  'moduleTests',
  'courseProject',
  'courseWork',
  'calculationWorks',
  'homeWorks',
  'reviews',
] as const;

interface Props {
  details: StudyPlanDetails;
  view: (typeof studyPlanViews)[number];
}

interface Column {
  key: string;
  label: string;
  render: (discipline: StudyPlanDiscipline) => ReactNode;
}

export const StudyPlanTable = async ({ details, view }: Props) => {
  const [t, format] = await Promise.all([getTranslations('private.rnp'), getFormatter()]);
  const controls = Map.groupBy(details.controls, ({ disciplineId }) => disciplineId);
  const semesterHours = Map.groupBy(details.semesterHours, ({ disciplineId }) => disciplineId);
  const semesters = [...new Set(details.semesterHours.map(({ semester }) => semester))];
  const formatHours = (value?: number) => (value ? format.number(value) : '—');

  let disciplines = details.disciplines;
  let columns: Column[];

  if (view === 'controls') {
    disciplines = disciplines.filter(({ id }) => controls.has(id));
    columns = controlKeys.map((key) => ({
      key,
      label: t(`columns.${key}`),
      render: ({ id }) =>
        controls
          .get(id)
          ?.flatMap((control) => {
            const value = control[key];
            const result = value
              ? [typeof value === 'number' && value > 1 ? `${control.semester} (${value})` : String(control.semester)]
              : [];
            if (key === 'test' && control.differentiatedTest) {
              result.push(t('differentiatedTest', { semester: control.semester }));
            }
            return result;
          })
          .join(', ') || '—',
    }));
  } else if (view === 'semesters') {
    disciplines = disciplines.filter(({ id }) => semesterHours.has(id));
    columns = semesters.flatMap((semester) =>
      hourKeys.map((key) => ({
        key: `${semester}-${key}`,
        label: t('semesterColumn', { semester, hours: t(`columns.${key}`) }),
        render: ({ id }) => formatHours(semesterHours.get(id)?.find((entry) => entry.semester === semester)?.[key]),
      })),
    );
  } else {
    const modules = Map.groupBy(disciplines, ({ id, moduleId, cycleId }) =>
      moduleId ? `${moduleId}-${cycleId}` : `row-${id}`,
    );
    disciplines = Array.from(modules.values(), ([first]) => first);
    columns = (['credits', 'totalHours', ...hourKeys, 'independentWork'] as const).map((key) => ({
      key,
      label: t(`columns.${key}`),
      render: (discipline) => formatHours(discipline[key]),
    }));
  }

  if (!disciplines.length) {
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
          {columns.map(({ key, label }) => (
            <TableHead key={key} scope="col">
              {label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      {[...Map.groupBy(disciplines.entries(), ([, discipline]) => discipline.cycleId)].map(([cycleId, entries]) => (
        <TableBody key={cycleId}>
          <TableRow>
            <th scope="rowgroup" colSpan={columns.length + 3} className="bg-muted px-4 py-2 text-left font-semibold">
              {entries[0][1].cycle}
            </th>
          </TableRow>
          {entries.map(([index, discipline]) => (
            <TableRow key={discipline.id}>
              <TableCell>{index + 1}</TableCell>
              <TableCell>{discipline.name}</TableCell>
              <TableCell>{discipline.department}</TableCell>
              {columns.map(({ key, render }) => (
                <TableCell key={key} className="whitespace-nowrap tabular-nums">
                  {render(discipline)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      ))}
    </Table>
  );
};
