import { useFormatter, useTranslations } from 'next-intl';

import { TableHead, TableRow } from '@/components/ui/table';
import { type StudyPlanCycle } from '@/types/models/study-plan';

import { StudyPlanIdentityHeaders, StudyPlanTable, studyPlanGroupHeadingClass } from './study-plan-table';

interface Props {
  cycles: StudyPlanCycle[];
}

const columns = [
  ['exam', ['Exam']],
  ['test', ['Pass', 'GradedPass']],
  ['moduleTests', ['ModuleTest']],
  ['courseProject', ['CourseProject']],
  ['courseWork', ['CourseWork']],
  ['calculationWorks', ['CalculationWork']],
  ['homeWorks', ['HomeWork']],
  ['reviews', ['Review']],
] as const;

export const StudyPlanAssessmentsTable = ({ cycles }: Props) => {
  const t = useTranslations('private.rnp');
  const format = useFormatter();
  const rowsByCycle = cycles.map(({ id, name, disciplineAssessments }) => ({
    id,
    name,
    rows: disciplineAssessments.map((entry) => ({
      entry,
      cells: columns.map(
        ([, kinds]) =>
          entry.assessments
            .filter(({ kind }) => kinds.some((option) => option === kind))
            .map(({ semester, count, kind }) => {
              if (kind === 'GradedPass') {
                return t('differentiatedTest', { semester });
              }
              return count > 1 ? `${format.number(semester)} (${format.number(count)})` : format.number(semester);
            })
            .join(', ') || '—',
      ),
    })),
  }));

  return (
    <StudyPlanTable cycles={rowsByCycle} columnCount={columns.length}>
      <TableRow>
        <StudyPlanIdentityHeaders rowSpan={2} />
        <TableHead scope="colgroup" colSpan={columns.length} className={studyPlanGroupHeadingClass}>
          {t('headers.assessments')}
        </TableHead>
      </TableRow>
      <TableRow>
        {columns.map(([key]) => (
          <TableHead key={key} scope="col">
            {t(`columns.${key}`)}
          </TableHead>
        ))}
      </TableRow>
    </StudyPlanTable>
  );
};
