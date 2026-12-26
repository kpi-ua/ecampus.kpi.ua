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

export interface StudyPlanAssessment {
  semester: number;
  exam: boolean;
  test: boolean;
  differentiatedTest: boolean;
  courseProject: boolean;
  courseWork: boolean;
  moduleTests: number;
  calculationWorks: number;
  homeWorks: number;
  reviews: number;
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

interface StudyPlanSemesterWorkload extends StudyPlanContactHours {
  semester: number;
}

export interface StudyPlanDiscipline extends EntityIdName {
  moduleId: number | null;
  department: EntityIdName;
  workload: StudyPlanWorkload;
  assessments: StudyPlanAssessment[];
  semesterHours: StudyPlanSemesterWorkload[];
}

export interface StudyPlanCycle extends EntityIdName {
  disciplines: StudyPlanDiscipline[];
}

export const studyPlanViews = ['hours', 'controls', 'semesters'] as const;
export type StudyPlanView = (typeof studyPlanViews)[number];

export interface StudyPlanGroup extends EntityIdName {
  course: number | null;
}

export interface StudyPlanOverview {
  groups: StudyPlanGroup[];
  groupId: number | null;
  cycles: StudyPlanCycle[];
}
