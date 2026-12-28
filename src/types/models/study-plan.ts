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

export interface StudyPlanAssessmentCount {
  semester: number;
  count: number;
}

interface StudyPlanAssessments {
  exams: number[];
  passes: number[];
  gradedPasses: number[];
  courseProjects: number[];
  courseWorks: number[];
  moduleTests: StudyPlanAssessmentCount[];
  calculationWorks: StudyPlanAssessmentCount[];
  homeWorks: StudyPlanAssessmentCount[];
  reviews: StudyPlanAssessmentCount[];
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
  assessments: StudyPlanAssessments;
}

interface StudyPlanDisciplineSemesterHours extends StudyPlanEntry {
  hoursBySemester: Partial<Record<number, StudyPlanContactHours>>;
}

export interface StudyPlanCycle extends EntityIdName {
  moduleWorkloads: StudyPlanModuleWorkload[];
  disciplineAssessments: StudyPlanDisciplineAssessments[];
  disciplineSemesterHours: StudyPlanDisciplineSemesterHours[];
}

export interface StudyPlanGroup extends EntityIdName {
  course: number | null;
}

export interface StudyPlanOverview {
  groups: StudyPlanGroup[];
  groupName: string | null;
  semesters: number[];
  cycles: StudyPlanCycle[];
}
