'use server';

import { notFound } from 'next/navigation';
import { constants } from 'node:http2';
import qs from 'query-string';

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
} from '@/app/[locale]/(private)/module/dean-deputy/types';
import { campusFetch } from '@/lib/client';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import { type StudentRecord, type StudentGradeJournal } from '@/types/models/dean';

const fetchDeputyDean = <T>(url: string) => {
  if (process.env.APP_ENV !== 'development') {
    notFound();
  }

  return campusFetch<T>(url);
};

const getAccessibleReport = async <T>(url: string): Promise<T | null> => {
  const response = await fetchDeputyDean<T>(url);
  if (response.status === constants.HTTP_STATUS_FORBIDDEN) {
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
  const response = await fetchDeputyDean<T>(url);
  if (response.status === constants.HTTP_STATUS_FORBIDDEN) {
    return { data: null, error: 'accessDenied' } as const;
  }
  if (response.status === constants.HTTP_STATUS_NOT_FOUND) {
    return { data: null, error: 'recordNotFound' } as const;
  }
  if (!response.ok) {
    return { data: null, error: 'loadFailed' } as const;
  }
  return { data: await response.json(), error: null } as const;
};

export const getDeputyDeanStudentResults = async ({
  studentId,
  groupId,
  page,
}: {
  studentId: number;
  groupId: number;
  page: number;
}) =>
  getStudentData<DeputyDeanExamResultPage>(
    qs.stringifyUrl({
      url: `/deputy-dean/students/${studentId}/results/page`,
      query: { groupId, page, pageSize: PAGE_SIZE_DEFAULT },
    }),
  );

export const getDeputyDeanMonitoringGroups = async (departmentId: number) =>
  getAccessibleReport<DeputyDeanMonitoringGroup[]>(
    qs.stringifyUrl({ url: '/deputy-dean/monitoring/groups', query: { departmentId } }),
  );

export const getDeputyDeanGroupDisciplines = async (groupId: number) => {
  const response = await fetchDeputyDean<DeputyDeanGroupDiscipline[]>(
    `/deputy-dean/monitoring/groups/${groupId}/disciplines`,
  );
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
};

export const getDeputyDeanSheets = async ({
  groupId,
  disciplineId,
  employeeId,
}: {
  groupId: number;
  disciplineId: number;
  employeeId?: number;
}) => {
  const response = await fetchDeputyDean<DeputyDeanMonitoringSheet[]>(
    qs.stringifyUrl({
      url: '/deputy-dean/monitoring/sheets',
      query: { groupId, disciplineId, employeeId },
    }),
  );
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
};

export const getDeputyDeanSheetMarks = async (monitoringId: number) => {
  const response = await fetchDeputyDean<DeputyDeanSheetMark[]>(`/deputy-dean/monitoring/sheets/${monitoringId}/marks`);
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
};

export const getDeputyDeanEmployees = async (departmentId: number) => {
  const response = await fetchDeputyDean<DeputyDeanEmployee[]>(
    qs.stringifyUrl({ url: '/deputy-dean/monitoring/employees', query: { departmentId } }),
  );
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
};

export const getDeputyDeanEmployeeDisciplines = async (employeeId: number) => {
  const response = await fetchDeputyDean<DeputyDeanEmployeeDiscipline[]>(
    `/deputy-dean/monitoring/employees/${employeeId}/disciplines`,
  );
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
};

export const getDeputyDeanEmployeeActivity = async (employeeId: number) => {
  const response = await fetchDeputyDean<DeputyDeanEmployeeActivity[]>(
    `/deputy-dean/monitoring/employees/${employeeId}/activity`,
  );
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
};

export const getDeputyDeanDepartmentStatistics = async (departmentId: number) => {
  const response = await fetchDeputyDean<DeputyDeanDepartmentStatistics[]>(
    qs.stringifyUrl({ url: '/deputy-dean/department-statistics', query: { departmentId } }),
  );
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
};

export const getDeputyDeanDepartmentSummary = async (departmentId?: number) => {
  const response = await fetchDeputyDean<DeputyDeanDepartmentSummary>(
    qs.stringifyUrl({ url: '/deputy-dean/department-summary', query: { departmentId } }),
  );
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
};

export const getDeputyDeanDepartments = async () => {
  const response = await fetchDeputyDean<DeputyDeanDepartment[]>('/deputy-dean/monitoring/departments');
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
};

export const getDeputyDeanOtherDepartmentStatistics = async (departmentId: number) => {
  const response = await fetchDeputyDean<DeputyDeanDepartmentStatistics[]>(
    qs.stringifyUrl({ url: '/deputy-dean/department-statistics/other', query: { departmentId } }),
  );
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
};

export const getDeputyDeanStudentRecord = async (studentId: number) =>
  getStudentData<StudentRecord>(`/dean/students/${studentId}`);

export const getDeputyDeanGradeJournal = async (studentId: number, sheetId: number) =>
  getStudentData<StudentGradeJournal>(`/dean/students/${studentId}/monitoring/${sheetId}`);
