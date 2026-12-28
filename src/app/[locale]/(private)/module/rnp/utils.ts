import { EMPTY_VALUE } from '@/lib/constants/common';
import { type StudyPlanAssessmentCount, type StudyPlanCycle } from '@/types/models/study-plan';

import { FILTER_FIELDS, HOUR_COLUMNS, WORKLOAD_COLUMNS } from './constants';

export const toSelectOptions = (items: { id: number; name: string }[]) =>
  items.map(({ id, name }) => ({ value: id, label: name }));

export const getFilterChange = (index: number, value: number | null) => ({
  ...Object.fromEntries(FILTER_FIELDS.slice(index + 1).map(([name]) => [name, null])),
  [FILTER_FIELDS[index][0]]: value,
  groupName: null,
});

const formatHours = (hours: number | undefined, formatNumber: (value: number) => string) =>
  hours ? formatNumber(hours) : EMPTY_VALUE;

export const getAssessmentRows = (
  cycles: StudyPlanCycle[],
  formatNumber: (value: number) => string,
  formatGradedPass: (semester: number) => string,
) => {
  const formatSemesters = (semesters: number[]) =>
    semesters.map((semester) => formatNumber(semester)).join(', ') || EMPTY_VALUE;
  const formatCounts = (assessments: StudyPlanAssessmentCount[]) =>
    assessments
      .map(({ semester, count }) =>
        count > 1 ? `${formatNumber(semester)} (${formatNumber(count)})` : formatNumber(semester),
      )
      .join(', ') || EMPTY_VALUE;

  return cycles.map(({ id, name, disciplineAssessments }) => ({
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
        ...passes.map((semester) => ({ semester, label: formatNumber(semester) })),
        ...gradedPasses.map((semester) => ({ semester, label: formatGradedPass(semester) })),
      ].sort((a, b) => a.semester - b.semester);

      return {
        entry,
        cells: [
          formatSemesters(exams),
          passLabels.map(({ label }) => label).join(', ') || EMPTY_VALUE,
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
};

export const getWorkloadRows = (cycles: StudyPlanCycle[], formatNumber: (value: number) => string) =>
  cycles.map(({ id, name, moduleWorkloads }) => ({
    id,
    name,
    rows: moduleWorkloads.map((entry) => ({
      entry,
      cells: [...WORKLOAD_COLUMNS, 'independentWork' as const].map((key) => {
        const hours = entry.workload[key];
        return formatHours(hours, formatNumber);
      }),
    })),
  }));

export const getSemesterHoursRows = (
  cycles: StudyPlanCycle[],
  semesters: number[],
  formatNumber: (value: number) => string,
) =>
  cycles.map(({ id, name, disciplineSemesterHours }) => ({
    id,
    name,
    rows: disciplineSemesterHours.map((entry) => ({
      entry,
      cells: semesters.flatMap((semester) =>
        HOUR_COLUMNS.map((key) => {
          const hours = entry.hoursBySemester[semester]?.[key];
          return formatHours(hours, formatNumber);
        }),
      ),
    })),
  }));
