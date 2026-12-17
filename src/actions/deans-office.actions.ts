'use server';

import { revalidatePath } from 'next/cache';
import qs from 'query-string';

import { campusFetch } from '@/lib/client';
import {
  type DeansOfficeDiscipline,
  type DeansOfficeGroupCount,
  type DeansOfficeOptions,
  type DeansOfficeReportRow,
  type DeansOfficeStudentSearchResult,
} from '@/types/models/deans-office';
import { type EntityIdName } from '@/types/models/entity-id-name';

async function getData<T>(path: string, query?: Record<string, number | string | null | undefined>) {
  const url = qs.stringifyUrl({ url: '/deans-office/' + path, query }, { skipNull: true });
  const response = await campusFetch<T>(url);
  if (!response.ok) {
    throw new Error(`DeansOffice request failed: ${response.status}`);
  }
  return response.json();
}

export async function getDeansOfficeOptions() {
  return getData<DeansOfficeOptions>('options');
}

export async function getDeansOfficeGroups(departmentId: number, course: number) {
  return getData<EntityIdName[]>('groups', { departmentId, course });
}

export async function getDeansOfficeStudents(groupId: number) {
  return getData<EntityIdName[]>(`groups/${groupId}/students`);
}

export async function searchDeansOfficeStudents(groupId: number, search: string) {
  return getData<DeansOfficeStudentSearchResult[]>('students', { groupId, search });
}

export async function getDeansOfficePrograms(departmentId: number) {
  return getData<EntityIdName[]>('programs', { departmentId });
}

export async function getDeansOfficeDisciplines(filters: {
  departmentId: number;
  programId: number;
  semester?: number;
  periodTypeId?: number | null;
}) {
  return getData<DeansOfficeDiscipline[]>('disciplines', filters);
}

export async function getDeansOfficeGroupCounts() {
  return getData<DeansOfficeGroupCount[]>('group-counts');
}

export async function getDeansOfficeReport(semester: number, periodTypeId: number) {
  return getData<DeansOfficeReportRow[]>('reports', { semester, periodTypeId });
}

async function updateData(path: string, body: Record<string, number | null>) {
  const response = await campusFetch('/deans-office/' + path, { method: 'PUT', body: JSON.stringify(body) });
  if (!response.ok) {
    throw new Error(`DeansOffice request failed: ${response.status}`);
  }
  revalidatePath('/[locale]/module/deans-office', 'layout');
}

export async function setDeansOfficeStudentGroup(
  studentId: number,
  groupId: number | null,
  currentGroupId: number | null,
) {
  await updateData(`students/${studentId}/group`, { groupId, currentGroupId });
}

export async function setDeansOfficeAttestationSemester(disciplineId: number, semester: number | null) {
  await updateData(`disciplines/${disciplineId}/attestation-semester`, { semester });
}
