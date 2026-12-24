export enum DeputyDeanView {
  Groups = 'groups',
  Results = 'results',
  MonitoringGroups = 'monitoring-groups',
  DepartmentGroups = 'department-groups',
  GroupLoad = 'group-load',
  Sheets = 'sheets',
  Sheet = 'sheet',
  Employees = 'employees',
  EmployeeLoad = 'employee-load',
  Statistics = 'statistics',
  OutwardStatistics = 'outward-statistics',
  Summary = 'summary',
}

export const SECTIONS = [
  ['groups', DeputyDeanView.Groups],
  ['monitoring', DeputyDeanView.MonitoringGroups],
] as const;

export const MONITORING_VIEWS = [
  DeputyDeanView.MonitoringGroups,
  DeputyDeanView.Employees,
  DeputyDeanView.Summary,
] as const;

export const STUDENT_RECORD_TABS = ['surveys', 'calendar', 'monitoring'] as const;
export const STUDENT_TABS = [...STUDENT_RECORD_TABS, 'session'] as const;

export const EXAM_RESULT_COLUMNS = ['discipline', 'controlForm', 'examiner', 'eventDate', 'mark'] as const;

export const DEPUTY_DEAN_PATH = '/module/dean-deputy';

export enum DeputyDeanExamStatus {
  Editing = 'Editing',
  Submitted = 'Submitted',
  Closed = 'Closed',
  Pending = 'Pending',
}

export enum DeputyDeanMarkStatus {
  Missing = 'Missing',
  Graded = 'Graded',
  NotAdmitted = 'NotAdmitted',
  NotGraded = 'NotGraded',
}
