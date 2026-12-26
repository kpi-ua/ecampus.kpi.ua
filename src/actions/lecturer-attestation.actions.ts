'use server';

import { revalidatePath } from 'next/cache';
import qs from 'query-string';

import type { AttestationOptions, AttestationResults } from '@/app/[locale]/(private)/module/attestation/types';
import { campusFetch } from '@/lib/client';
import type { AttestationResult } from '@/types/enums/attestation-result';

const endpoint = '/attestation/lecturer';

interface AttestationOptionsQuery {
  semester: '1' | '2' | null;
  load: number | null;
}

export async function getLecturerAttestationOptions({
  semester,
  load,
}: AttestationOptionsQuery): Promise<AttestationOptions> {
  const response = await campusFetch<AttestationOptions>(
    qs.stringifyUrl({ url: `${endpoint}/options`, query: { semester, load } }, { skipNull: true }),
  );
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
}

export async function getLecturerAttestationResults(loadId: number, semester: number): Promise<AttestationResults> {
  const response = await campusFetch<AttestationResults>(
    qs.stringifyUrl({ url: `${endpoint}/loads/${loadId}/results`, query: { semester } }),
  );
  if (!response.ok) {
    throw new Error(`${response.status} Error`);
  }
  return response.json();
}

interface SaveLecturerAttestationResultParams {
  loadId: number;
  periodId: number;
  studentId: number;
  result: AttestationResult;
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
