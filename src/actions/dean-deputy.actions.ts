'use server';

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
  DeputyDeanCourseIndicators,
  DeputyDeanDepartment,
} from '@/app/[locale]/(private)/module/dean-deputy/types';
import { campusFetch } from '@/lib/client';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import { EducationLevel } from '@/types/enums/education-level';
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

export const getDeputyDeanStudentResults = async (studentId: number, groupId: number, page: number) =>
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

const educationLevels = {
  bachelor: EducationLevel.Bachelor,
  master: EducationLevel.Master,
  phd: EducationLevel.DoctorOfPhilosophy,
} as const;

type CourseIndicatorsResponse = Omit<DeputyDeanCourseIndicators, 'educationLevel'> & {
  educationLevel: keyof typeof educationLevels;
};

const mapCourseIndicators = (item: CourseIndicatorsResponse): DeputyDeanCourseIndicators => ({
  ...item,
  educationLevel: educationLevels[item.educationLevel],
});

export const getDeputyDeanDepartmentSummary = async (departmentId?: number): Promise<DeputyDeanDepartmentSummary> => {
  const report = await getReport<DeputyDeanDepartmentSummary<CourseIndicatorsResponse>>(
    qs.stringifyUrl({ url: '/deputy-dean/department-summary', query: { departmentId } }),
  );
  return {
    ...report,
    departments: report.departments.map((department) => ({
      ...department,
      curriculum: department.curriculum.map(mapCourseIndicators),
      outwardTeaching: department.outwardTeaching.map(mapCourseIndicators),
    })),
  };
};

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
