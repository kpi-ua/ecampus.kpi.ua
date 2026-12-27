'use server';

import { revalidatePath } from 'next/cache';
import { constants } from 'node:http2';

import { campusFetch } from '@/lib/client';
import {
  type LecturerSessionMark,
  type LecturerSessionSheet,
  type LecturerSessionSheetDetails,
} from '@/types/models/lecturer-session';

const ENDPOINT = 'session/lecturer';
const sheetEndpoint = (sheetId: string, retake: number) =>
  `${ENDPOINT}/sheets/${encodeURIComponent(sheetId)}/${retake}`;

export const getLecturerSessionSheets = async (): Promise<LecturerSessionSheet[]> => {
  const response = await campusFetch<LecturerSessionSheet[]>(`${ENDPOINT}/sheets`);
  if (!response.ok) {
    throw new Error('Failed to load session sheets');
  }

  return response.json();
};

export const getLecturerSessionSheet = async (
  sheetId: string,
  retake: number,
): Promise<LecturerSessionSheetDetails | null> => {
  const response = await campusFetch<LecturerSessionSheetDetails>(sheetEndpoint(sheetId, retake));
  if (response.status === constants.HTTP_STATUS_NOT_FOUND) {
    return null;
  }
  if (!response.ok) {
    throw new Error('Failed to load the session sheet');
  }

  return response.json();
};

export const saveLecturerSessionMark = async ({
  sheetId,
  retake,
  studentId,
  mark,
}: {
  sheetId: string;
  retake: number;
  studentId: string;
  mark: LecturerSessionMark;
}): Promise<void> => {
  const response = await campusFetch(`${sheetEndpoint(sheetId, retake)}/students/${encodeURIComponent(studentId)}`, {
    method: 'PUT',
    body: JSON.stringify(mark),
  });
  if (!response.ok) {
    throw new Error('Failed to save the session mark');
  }

  revalidatePath('/[locale]/(private)/module/vedomost/sheets/[sheetId]/[retake]', 'page');
};
