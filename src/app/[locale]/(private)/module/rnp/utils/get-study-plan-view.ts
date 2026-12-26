import { type StudyPlanCycle, type StudyPlanDiscipline, type StudyPlanView } from '@/types/models/study-plan';

const hourKeys = ['classroomHours', 'lecture', 'practice', 'laboratory'] as const;
const assessmentKeys = [
  'exam',
  'test',
  'moduleTests',
  'courseProject',
  'courseWork',
  'calculationWorks',
  'homeWorks',
  'reviews',
] as const;

interface AssessmentMarker {
  semester: number;
  count: number;
  differentiated?: boolean;
}

export type StudyPlanTableValue = number | AssessmentMarker[] | undefined;

interface Column {
  key: string;
  label: string;
  semester?: number;
  value: (discipline: StudyPlanDiscipline) => StudyPlanTableValue;
}

export const getStudyPlanView = (cycles: StudyPlanCycle[], view: StudyPlanView, course?: number | null) => {
  let columns: Column[];
  let selectRows: (rows: StudyPlanDiscipline[]) => StudyPlanDiscipline[];

  switch (view) {
    case 'controls':
      selectRows = (rows) => rows.filter(({ assessments }) => assessments.length > 0);
      columns = assessmentKeys.map((key) => ({
        key,
        label: key,
        value: ({ assessments }) =>
          assessments.flatMap((assessment) => {
            const markers: AssessmentMarker[] = [];
            if (assessment[key]) {
              markers.push({ semester: assessment.semester, count: Number(assessment[key]) });
            }
            if (key === 'test' && assessment.differentiatedTest) {
              markers.push({ semester: assessment.semester, count: 1, differentiated: true });
            }
            return markers;
          }),
      }));
      break;
    case 'semesters': {
      const semesters = new Set(
        cycles.flatMap(({ disciplines }) =>
          disciplines.flatMap(({ semesterHours }) => semesterHours.map(({ semester }) => semester)),
        ),
      );
      if (course && course > 0) {
        semesters.add(course * 2 - 1);
        semesters.add(course * 2);
      }
      selectRows = (rows) => rows.filter(({ semesterHours }) => semesterHours.length > 0);
      columns = [...semesters]
        .sort((left, right) => left - right)
        .flatMap((semester) =>
          hourKeys.map((key) => ({
            key: `${semester}-${key}`,
            label: key,
            semester,
            value: ({ semesterHours }) => semesterHours.find((hours) => hours.semester === semester)?.[key],
          })),
        );
      break;
    }
    default:
      selectRows = (rows) => {
        const modules = Map.groupBy(rows, ({ id, moduleId }) => (moduleId ? `module-${moduleId}` : `discipline-${id}`));
        return Array.from(modules.values(), ([discipline]) => discipline);
      };
      columns = (['credits', 'totalHours', ...hourKeys, 'independentWork'] as const).map((key) => ({
        key,
        label: key,
        value: ({ workload }) => workload[key],
      }));
  }

  let number = 0;
  const visibleCycles = cycles.flatMap(({ id, name, disciplines }) => {
    const rows = selectRows(disciplines);
    return rows.length ? [{ id, name, rows: rows.map((discipline) => ({ discipline, number: ++number })) }] : [];
  });

  return { columns, cycles: visibleCycles };
};
