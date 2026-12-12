'use server';

import { revalidatePath } from 'next/cache';

import { campusFetch } from '@/lib/client';
import {
  CreateThesisCampaignPayload,
  ThesisActionResult,
  ThesisCampaign,
  ThesisCampaignStudents,
  ThesisDepartment,
  ThesisStudentView,
} from '@/types/models/thesis';

// URL pathname (no [locale] prefix, no route group).
const THESIS_LECTURER_PATH = '/module/thesislecturer';

const read = async <T>(url: string, failure: string): Promise<T> => {
  const response = await campusFetch<T>(url);
  if (!response.ok) {
    throw new Error(`${failure}: ${response.status} ${response.statusText}`);
  }
  return (await response.json()) as T;
};

export const getThesisDepartments = async (): Promise<ThesisDepartment[]> =>
  read<ThesisDepartment[]>('thesis/departments', 'Failed to fetch thesis departments');

export const getThesisCampaigns = async (): Promise<ThesisCampaign[]> =>
  read<ThesisCampaign[]>('thesis/campaigns', 'Failed to fetch thesis campaigns');

/** `null` when the campaign is unknown or belongs to a department the user does not coordinate or head. */
export const getThesisCampaignStudents = async (id: number): Promise<ThesisCampaignStudents | null> => {
  const response = await campusFetch<ThesisCampaignStudents>(`thesis/campaigns/${id}/students`);
  if (response.status === 403 || response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Failed to fetch thesis students: ${response.status} ${response.statusText}`);
  }
  return (await response.json()) as ThesisCampaignStudents;
};

export const getThesisStudentView = async (): Promise<ThesisStudentView> =>
  read<ThesisStudentView>('thesis/my', 'Failed to fetch the thesis student view');

const toResult = async (response: Response, failure: string): Promise<ThesisActionResult> => {
  if (response.ok) {
    revalidatePath(THESIS_LECTURER_PATH);
    return { ok: true };
  }

  if (response.status === 400) {
    const body = (await response.json().catch(() => null)) as { code?: string } | null;
    if (body?.code) {
      return { ok: false, code: body.code };
    }
  }

  throw new Error(`${failure}: ${response.status} ${response.statusText}`);
};

export const createThesisCampaign = async (payload: CreateThesisCampaignPayload): Promise<ThesisActionResult> => {
  const response = await campusFetch('thesis/campaigns', { method: 'POST', body: JSON.stringify(payload) });
  return toResult(response, 'Failed to create the thesis campaign');
};

export const deleteThesisCampaign = async (id: number): Promise<ThesisActionResult> => {
  const response = await campusFetch(`thesis/campaigns/${id}`, { method: 'DELETE' });
  return toResult(response, 'Failed to delete the thesis campaign');
};
