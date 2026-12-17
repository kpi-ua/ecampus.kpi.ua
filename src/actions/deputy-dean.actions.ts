'use server';

import qs from 'query-string';

import { type ExamResultSortColumn } from '@/app/[locale]/(private)/module/deputy-dean/student-results-search-params';
import {
  DeputyDeanGroup,
  DeputyDeanAgreement,
  DeputyDeanExamResultPage,
  DeputyDeanMonitoringGroup,
  DeputyDeanGroupDiscipline,
  DeputyDeanMonitoringSheet,
  DeputyDeanSheetMark,
  DeputyDeanEmployee,
  DeputyDeanEmployeeDiscipline,
  DeputyDeanEmployeeActivity,
  DeputyDeanDepartmentStatistics,
  DeputyDeanDepartmentSummary,
  DeputyDeanDepartment,
} from '@/app/[locale]/(private)/module/deputy-dean/types';
import { campusFetch } from '@/lib/client';
import { type StudentRecord, type StudentGradeJournal } from '@/types/models/dean';

const getReport = async <T>(url: string): Promise<T> => {
  const response = await campusFetch<T>(url);
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
};

const getAccessibleReport = async <T>(url: string): Promise<T | null> => {
  const response = await campusFetch<T>(url);
  if (response.status === 403) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
};

export const getDeputyDeanGroups = async () => getAccessibleReport<DeputyDeanGroup[]>('/deputy-dean/groups');

export const getDeputyDeanAgreements = async (groupId: number) =>
  getAccessibleReport<DeputyDeanAgreement[]>(qs.stringifyUrl({ url: '/deputy-dean/agreements', query: { groupId } }));

const getStudentData = async <T>(url: string) => {
  const response = await campusFetch<T>(url);
  if (response.status === 403) {
    return { data: null, error: 'accessDenied' } as const;
  }
  if (response.status === 404) {
    return { data: null, error: 'recordNotFound' } as const;
  }
  if (!response.ok) {
    return { data: null, error: 'loadFailed' } as const;
  }
  return { data: await response.json(), error: null } as const;
};

export const getDeputyDeanStudentResults = async ({
  studentId,
  ...query
}: {
  studentId: number;
  groupId: number;
  page: number;
  pageSize: number;
  sort: ExamResultSortColumn | null;
  descending: boolean;
}) => {
  return getStudentData<DeputyDeanExamResultPage>(
    qs.stringifyUrl({ url: `/deputy-dean/students/${studentId}/results/page`, query }, { skipNull: true }),
  );
};

export const getDeputyDeanMonitoringGroups = async (departmentId: number) =>
  getAccessibleReport<DeputyDeanMonitoringGroup[]>(
    qs.stringifyUrl({ url: '/deputy-dean/monitoring/groups', query: { departmentId } }),
  );

export const getDeputyDeanGroupDisciplines = async (groupId: number) =>
  getReport<DeputyDeanGroupDiscipline[]>(`/deputy-dean/monitoring/groups/${groupId}/disciplines`);

export const getDeputyDeanSheets = async (groupId: number, disciplineId: number, employeeId?: number) =>
  getReport<DeputyDeanMonitoringSheet[]>(
    qs.stringifyUrl({
      url: '/deputy-dean/monitoring/sheets',
      query: { groupId, disciplineId, employeeId },
    }),
  );

export const getDeputyDeanSheetMarks = async (monitoringId: number) =>
  getReport<DeputyDeanSheetMark[]>(`/deputy-dean/monitoring/sheets/${monitoringId}/marks`);

export const getDeputyDeanEmployees = async (departmentId: number) =>
  getReport<DeputyDeanEmployee[]>(
    qs.stringifyUrl({ url: '/deputy-dean/monitoring/employees', query: { departmentId } }),
  );

export const getDeputyDeanEmployeeDisciplines = async (employeeId: number) =>
  getReport<DeputyDeanEmployeeDiscipline[]>(`/deputy-dean/monitoring/employees/${employeeId}/disciplines`);

export const getDeputyDeanEmployeeActivity = async (employeeId: number) =>
  getReport<DeputyDeanEmployeeActivity[]>(`/deputy-dean/monitoring/employees/${employeeId}/activity`);

export const getDeputyDeanDepartmentStatistics = async (departmentId: number) =>
  getReport<DeputyDeanDepartmentStatistics[]>(
    qs.stringifyUrl({ url: '/deputy-dean/department-statistics', query: { departmentId } }),
  );

export const getDeputyDeanDepartmentSummary = async (departmentId?: number) =>
  getReport<DeputyDeanDepartmentSummary>(
    qs.stringifyUrl({ url: '/deputy-dean/department-summary', query: { departmentId } }),
  );

export const getDeputyDeanDepartments = async () =>
  getReport<DeputyDeanDepartment[]>('/deputy-dean/monitoring/departments');

export const getDeputyDeanOtherDepartmentStatistics = async (departmentId: number) =>
  getReport<DeputyDeanDepartmentStatistics[]>(
    qs.stringifyUrl({ url: '/deputy-dean/department-statistics/other', query: { departmentId } }),
  );

export const getDeputyDeanStudentRecord = async (studentId: number) =>
  getStudentData<StudentRecord>(`/dean/students/${studentId}`);

export const getDeputyDeanGradeJournal = async (studentId: number, sheetId: number) =>
  getStudentData<StudentGradeJournal>(`/dean/students/${studentId}/monitoring/${sheetId}`);
