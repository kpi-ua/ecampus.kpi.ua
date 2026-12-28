'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';
import { constants } from 'node:http2';

import { DSR_API_PATH, DSR_PATH } from '@/app/[locale]/(private)/module/hignyak/routes';
import { campusFetch } from '@/lib/client';
import {
  type DsrSheetDetails,
  type DsrSheetFacultyCount,
  type DsrSheetKind,
  type DsrSheetSchedule,
  type DsrSheetSummary,
} from '@/types/models/dsr-sheets';

async function getSheetData<T>(path: string) {
  const response = await campusFetch<T>(`${DSR_API_PATH}/sheets/${path}`);
  if (response.status === constants.HTTP_STATUS_NOT_FOUND || response.status === constants.HTTP_STATUS_FORBIDDEN) {
    notFound();
  }
  if (!response.ok) {
    throw new Error(`DSR sheet request failed: ${response.status}`);
  }

  return response.json();
}

export async function getDsrSheetFaculties(kind: DsrSheetKind) {
  return getSheetData<DsrSheetFacultyCount[]>(`${kind}/faculties`);
}

export async function getDsrFacultySheets(kind: DsrSheetKind, id: number) {
  return getSheetData<DsrSheetSummary[]>(`${kind}/faculties/${id}`);
}

export async function getDsrSheet(kind: DsrSheetKind, id: number) {
  return getSheetData<DsrSheetDetails>(`${kind}/${id}`);
}

export async function updateDsrSheetSchedule(
  { kind, id }: { kind: DsrSheetKind; id: number },
  schedule: DsrSheetSchedule,
) {
  const response = await campusFetch(`${DSR_API_PATH}/sheets/${kind}/${id}/schedule`, {
    method: 'PUT',
    body: JSON.stringify(schedule),
  });

  if (response.ok) {
    revalidatePath(`/[locale]${DSR_PATH}/sheets`, 'layout');
  }

  return response.ok;
}
