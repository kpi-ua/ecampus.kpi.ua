import { type EntityIdName } from '@/types/models/entity-id-name';

export interface StudyPlan extends EntityIdName {
  yearId: number;
  year: string;
  departmentId: number;
  department: string;
  educationLevelId: number;
  educationLevel: string;
  programId: number;
  program: string;
  studyFormId: number;
  studyForm: string;
}

export interface StudyPlanCatalog {
  student: boolean;
  currentYearId: number | null;
  plans: StudyPlan[];
}

export interface StudyPlanHours {
  lecture: number;
  practice: number;
  laboratory: number;
  classroomHours: number;
}

export interface StudyPlanDiscipline extends StudyPlanHours {
  id: number;
  moduleId: number | null;
  cycleId: number;
  name: string;
  department: string;
  cycle: string;
  credits: number;
  independentWork: number;
  totalHours: number;
}

export interface StudyPlanControl {
  disciplineId: number;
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

export interface StudyPlanSemesterHours extends StudyPlanHours {
  disciplineId: number;
  semester: number;
}

export interface StudyPlanDetails {
  groups: EntityIdName[];
  groupId: number | null;
  disciplines: StudyPlanDiscipline[];
  controls: StudyPlanControl[];
  semesterHours: StudyPlanSemesterHours[];
}
