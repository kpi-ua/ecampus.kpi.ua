import { type EducationLevel } from '@/types/enums/education-level';
import { type Department } from '@/types/models/dean';
import { EntityIdName } from '@/types/models/entity-id-name';

import { DeputyDeanExamStatus, DeputyDeanMarkStatus, DeputyDeanView } from './constants';

export type DeputyDeanSection = 'groups' | 'monitoring';

type DepartmentRoute = { departmentId: number };
type DisciplineRoute = DepartmentRoute & { groupId: number; disciplineId: number; employeeId?: number };

export type DeputyDeanQuery =
  | { view: DeputyDeanView.Groups | DeputyDeanView.MonitoringGroups | DeputyDeanView.Employees }
  | { view: DeputyDeanView.Results; groupId: number; studentId: number }
  | (DepartmentRoute & {
      view:
        | DeputyDeanView.DepartmentGroups
        | DeputyDeanView.DepartmentEmployees
        | DeputyDeanView.Statistics
        | DeputyDeanView.OutwardStatistics;
    })
  | (DepartmentRoute & { view: DeputyDeanView.GroupLoad; groupId: number })
  | (DepartmentRoute & { view: DeputyDeanView.EmployeeLoad; employeeId: number })
  | (DisciplineRoute & { view: DeputyDeanView.Sheets })
  | (DisciplineRoute & { view: DeputyDeanView.Sheet; monitoringId: number })
  | { view: DeputyDeanView.Summary; departmentId?: number };

export interface DeputyDeanGroup {
  course: number;
  group: EntityIdName;
  curator: string;
  department: string;
}

export interface DeputyDeanAgreement {
  studentId: number;
  fullName: string;
  status: string;
  group: EntityIdName;
  department: string;
  hasAgreement: boolean | null;
  acceptedAt: string | null;
}

export interface DeputyDeanExamResult {
  discipline: string;
  controlForm: string;
  examiner: string;
  part: number;
  status: DeputyDeanExamStatus;
  eventDate: string | null;
  opensAt: string | null;
  closesAt: string | null;
  mark: number | null;
  markStatus: DeputyDeanMarkStatus;
  nationalScale: string | null;
}

export interface DeputyDeanExamResultPage {
  items: DeputyDeanExamResult[];
  totalCount: number;
  pageSize: number;
}

export interface DeputyDeanMonitoringGroup {
  course: number;
  group: EntityIdName;
  disciplineCount: number;
  sheetCount: number;
}

export interface DeputyDeanGroupDiscipline {
  course: number;
  group: EntityIdName;
  discipline: EntityIdName;
  teachingDepartment: string;
  sheetCount: number;
}

export interface DeputyDeanMonitoringSheet {
  course: number;
  sheetId: number;
  employeeSheetId: number;
  group: EntityIdName;
  discipline: EntityIdName;
  employee: EntityIdName;
  name: string;
  assessmentCount: number;
  markCount: number;
}

export interface DeputyDeanSheetMark {
  student: EntityIdName;
  employeeSheetId: number;
  assessment: EntityIdName | null;
  assessmentDate: string | null;
  sheetName: string;
  lecturer: string;
  mark: number | null;
}

export interface DeputyDeanEmployee {
  employeeId: number;
  fullName: string;
  department: string;
  status: string | null;
  contractEnd: string | null;
  sheetCount: number;
}

export interface DeputyDeanEmployeeDiscipline {
  employee: EntityIdName;
  group: EntityIdName;
  discipline: EntityIdName;
  teachingTypes: string | null;
  sheetCount: number;
}

export interface DeputyDeanEmployeeActivity {
  employee: EntityIdName;
  department: string;
  date: string;
}

export interface DeputyDeanDepartmentStatistics {
  departmentId: number;
  group: EntityIdName;
  discipline: EntityIdName;
  teachingDepartment: EntityIdName;
  recipientDepartment: string;
  lecturers: string | null;
  semester: number;
  markCount: number;
}

export interface DeputyDeanCourseIndicators {
  educationLevel: EducationLevel;
  course: number;
  groupCount: number;
  moduleCount: number;
  sheetCount: number;
  filledSheetCount: number;
}

export interface DeputyDeanDepartmentIndicators<TCourse = DeputyDeanCourseIndicators> {
  faculty: string;
  department: EntityIdName;
  curriculum: TCourse[];
  outwardTeaching: TCourse[];
}

export interface DeputyDeanDepartmentSummary<TCourse = DeputyDeanCourseIndicators> {
  yearId: number;
  semester: number;
  departments: DeputyDeanDepartmentIndicators<TCourse>[];
}

export type DeputyDeanDepartment = Pick<Department, 'id' | 'name' | 'faculty'>;

export type DeputyDeanExportQuery =
  | { report: 'groups'; department: string | null; course: number | null }
  | { report: 'statistics'; departmentId: number; semester?: number; outward?: boolean }
  | { report: 'marks'; monitoringId: number };
