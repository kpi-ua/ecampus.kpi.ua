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
