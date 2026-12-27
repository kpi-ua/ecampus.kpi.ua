import { type EntityIdName } from '@/types/models/entity-id-name';

export interface StudyPlanFilterSelection {
  yearId: number | null;
  departmentId: number | null;
  educationLevelId: number | null;
  programId: number | null;
  studyFormId: number | null;
  planId: number | null;
}

interface StudyPlanFilter {
  selectedId: number | null;
  options: EntityIdName[];
}

export interface StudyPlanFilterOptions {
  year: StudyPlanFilter;
  department: StudyPlanFilter;
  qualification: StudyPlanFilter;
  program: StudyPlanFilter;
  studyMode: StudyPlanFilter;
  plan: StudyPlanFilter;
}

type StudyPlanAssessmentKind =
  | 'Exam'
  | 'Pass'
  | 'GradedPass'
  | 'ModuleTest'
  | 'CourseProject'
  | 'CourseWork'
  | 'CalculationWork'
  | 'HomeWork'
  | 'Review';

export interface StudyPlanAssessment {
  kind: StudyPlanAssessmentKind;
  semester: number;
  count: number;
}

interface StudyPlanContactHours {
  classroomHours: number;
  lecture: number;
  practice: number;
  laboratory: number;
}

interface StudyPlanWorkload extends StudyPlanContactHours {
  credits: number;
  totalHours: number;
  independentWork: number;
}

export interface StudyPlanEntry extends EntityIdName {
  department: EntityIdName;
}

interface StudyPlanModuleWorkload extends StudyPlanEntry {
  moduleId: number | null;
  workload: StudyPlanWorkload;
}

interface StudyPlanDisciplineAssessments extends StudyPlanEntry {
  assessments: StudyPlanAssessment[];
}

interface StudyPlanDisciplineSemesterHours extends StudyPlanEntry {
  hoursBySemester: Partial<Record<number, StudyPlanContactHours>>;
}

export interface StudyPlanCycle extends EntityIdName {
  moduleWorkloads: StudyPlanModuleWorkload[];
  disciplineAssessments: StudyPlanDisciplineAssessments[];
  disciplineSemesterHours: StudyPlanDisciplineSemesterHours[];
}

export const studyPlanViews = ['hours', 'controls', 'semesters'] as const;
export type StudyPlanView = (typeof studyPlanViews)[number];

export interface StudyPlanGroup extends EntityIdName {
  course: number | null;
}

export interface StudyPlanOverview {
  groups: StudyPlanGroup[];
  groupId: number | null;
  semesters: number[];
  cycles: StudyPlanCycle[];
}
