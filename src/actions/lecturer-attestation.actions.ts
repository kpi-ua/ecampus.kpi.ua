'use server';

import { revalidatePath } from 'next/cache';

import type { Load, Period, Sheet } from '@/app/[locale]/(private)/module/attestation/types';
import { campusFetch } from '@/lib/client';

const endpoint = '/attestation/lecturer';

async function read<T>(path: string) {
  const response = await campusFetch<T>(endpoint + path);
  if (!response.ok) {
    throw new Error('Unable to load lecturer attestation');
  }
  return response.json();
}

export async function getLecturerAttestationPeriods() {
  return read<Period[]>('/periods');
}

export async function getLecturerAttestationLoads(semester: number) {
  return read<Load[]>('/loads?semester=' + semester);
}

export async function getLecturerAttestationSheet(loadId: number, periodId: number) {
  return read<Sheet>(`/loads/${loadId}/periods/${periodId}`);
}

export async function saveLecturerAttestationResult(
  loadId: number,
  periodId: number,
  studentId: number,
  result: string,
) {
  if (
    ![loadId, periodId, studentId].every((id) => Number.isSafeInteger(id) && id > 0) ||
    (result !== 'a' && result !== 'na' && result !== 'nv')
  ) {
    throw new Error('Invalid lecturer attestation result');
  }

  const response = await campusFetch(`${endpoint}/loads/${loadId}/periods/${periodId}/students/${studentId}`, {
    method: 'PUT',
    body: JSON.stringify({ result }),
  });
  if (!response.ok) {
    throw new Error('Unable to save lecturer attestation result');
  }

  revalidatePath('/[locale]/(private)/module/attestation', 'page');
}
