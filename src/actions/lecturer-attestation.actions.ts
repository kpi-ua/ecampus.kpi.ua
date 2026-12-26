'use server';

import { revalidatePath } from 'next/cache';

import type { Load, Period, Sheet } from '@/app/[locale]/(private)/module/attestation/types';
import { campusFetch } from '@/lib/client';

const endpoint = '/attestation/lecturer';

export async function getLecturerAttestationPeriods(): Promise<Period[]> {
  const response = await campusFetch<Period[]>(`${endpoint}/periods`);
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
}

export async function getLecturerAttestationLoads(semester: number): Promise<Load[]> {
  const response = await campusFetch<Load[]>(`${endpoint}/loads?semester=${semester}`);
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
}

export async function getLecturerAttestationSheet(loadId: number, periodId: number): Promise<Sheet> {
  const response = await campusFetch<Sheet>(`${endpoint}/loads/${loadId}/periods/${periodId}`);
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
}

interface SaveLecturerAttestationResultParams {
  loadId: number;
  periodId: number;
  studentId: number;
  result: string;
}

export async function saveLecturerAttestationResult({
  loadId,
  periodId,
  studentId,
  result,
}: SaveLecturerAttestationResultParams): Promise<void> {
  const response = await campusFetch(`${endpoint}/loads/${loadId}/periods/${periodId}/students/${studentId}`, {
    method: 'PUT',
    body: JSON.stringify({ result }),
  });
  if (!response.ok) {
    throw new Error('Unable to save lecturer attestation result');
  }

  revalidatePath('/[locale]/(private)/module/attestation', 'page');
}
