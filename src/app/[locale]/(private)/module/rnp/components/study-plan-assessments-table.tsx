import { useFormatter, useTranslations } from 'next-intl';

import { TableHead, TableRow } from '@/components/ui/table';
import { type StudyPlanAssessmentCount, type StudyPlanCycle } from '@/types/models/study-plan';

import { StudyPlanIdentityHeaders, StudyPlanTable, studyPlanGroupHeadingClass } from './study-plan-table';

interface Props {
  cycles: StudyPlanCycle[];
}

const columns = [
  'exam',
  'test',
  'moduleTests',
  'courseProject',
  'courseWork',
  'calculationWorks',
  'homeWorks',
  'reviews',
] as const;

export const StudyPlanAssessmentsTable = ({ cycles }: Props) => {
  const t = useTranslations('private.rnp');
  const format = useFormatter();
  const formatSemesters = (semesters: number[]) =>
    semesters.map((semester) => format.number(semester)).join(', ') || '—';
  const formatCounts = (assessments: StudyPlanAssessmentCount[]) =>
    assessments
      .map(({ semester, count }) =>
        count > 1 ? `${format.number(semester)} (${format.number(count)})` : format.number(semester),
      )
      .join(', ') || '—';

  const rowsByCycle = cycles.map(({ id, name, disciplineAssessments }) => ({
    id,
    name,
    rows: disciplineAssessments.map((entry) => {
      const {
        exams,
        passes,
        gradedPasses,
        moduleTests,
        courseProjects,
        courseWorks,
        calculationWorks,
        homeWorks,
        reviews,
      } = entry.assessments;
      const passLabels = [
        ...passes.map((semester) => ({ semester, label: format.number(semester) })),
        ...gradedPasses.map((semester) => ({ semester, label: t('differentiatedTest', { semester }) })),
      ].sort((a, b) => a.semester - b.semester);

      return {
        entry,
        cells: [
          formatSemesters(exams),
          passLabels.map(({ label }) => label).join(', ') || '—',
          formatCounts(moduleTests),
          formatSemesters(courseProjects),
          formatSemesters(courseWorks),
          formatCounts(calculationWorks),
          formatCounts(homeWorks),
          formatCounts(reviews),
        ],
      };
    }),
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
        {columns.map((key) => (
          <TableHead key={key} scope="col">
            {t(`columns.${key}`)}
          </TableHead>
        ))}
      </TableRow>
    </StudyPlanTable>
  );
};
