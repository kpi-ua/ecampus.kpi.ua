'use server';

import { revalidatePath } from 'next/cache';

import { campusFetch } from '@/lib/client';
import {
  LMS_PROVIDERS,
  LmsCourseInfo,
  LmsJournalSummary,
  LmsJournalState,
  LmsProvider,
  LmsSyncActionResult,
  LmsSyncError,
  LmsSyncPreview,
  LmsSyncResult,
  LmsSyncSettings,
} from '@/types/models/lms-sync';

const LMS_SYNC_PATH = '/module/studysheet/lms-sync';

// A server action is a public endpoint: its arguments are not typed at run time, and they go into the API's path.
const checkJournal = (journalId: number) => {
  if (!Number.isInteger(journalId) || journalId <= 0) {
    throw new Error('Invalid journal');
  }
};

const checkProvider = (provider: LmsProvider) => {
  if (!LMS_PROVIDERS.includes(provider)) {
    throw new Error('Invalid LMS provider');
  }
};

/** A refusal with a code comes back as a result, so the page can say what to do; anything else throws. */
const toResult = async <T>(response: Response, failure: string): Promise<LmsSyncActionResult<T>> => {
  if (response.ok) {
    return { ok: true, data: (response.status === 204 ? undefined : await response.json()) as T };
  }

  const body = (await response.json().catch(() => null)) as { code?: LmsSyncError } | null;

  if (body?.code) {
    return { ok: false, error: body.code };
  }

  throw new Error(`${failure}: ${response.status} ${response.statusText}`);
};

export const getLmsJournals = async () => {
  const response = await campusFetch('lms/journals');
  return toResult<LmsJournalSummary[]>(response, 'Failed to fetch the journals');
};

export const getLmsJournalState = async (journalId: number) => {
  checkJournal(journalId);
  const response = await campusFetch(`lms/journals/${journalId}`);
  return toResult<LmsJournalState>(response, 'Failed to fetch the LMS sync state');
};

export const getLmsAuthorizationUrl = async (journalId: number, provider: LmsProvider) => {
  checkJournal(journalId);
  checkProvider(provider);
  const response = await campusFetch(`lms/${provider}/authorization-url?journalId=${journalId}`);
  return toResult<{ url: string }>(response, 'Failed to fetch the LMS consent address');
};

export const completeLmsAuthorization = async (provider: LmsProvider, code: string, state: string) => {
  checkProvider(provider);
  const response = await campusFetch(`lms/${provider}/authorization`, {
    method: 'POST',
    body: JSON.stringify({ code, state }),
  });
  return toResult<{ journalId: number }>(response, 'Failed to complete the LMS consent');
};

export const disconnectLms = async (provider: LmsProvider) => {
  checkProvider(provider);
  const response = await campusFetch(`lms/${provider}/authorization`, { method: 'DELETE' });
  const result = await toResult<void>(response, 'Failed to disconnect the LMS');
  revalidatePath(LMS_SYNC_PATH, 'layout');
  return result;
};

export const getLmsCourses = async (journalId: number, provider: LmsProvider) => {
  checkJournal(journalId);
  checkProvider(provider);
  const response = await campusFetch(`lms/journals/${journalId}/courses?provider=${provider}`);
  return toResult<LmsCourseInfo[]>(response, 'Failed to fetch the LMS courses');
};

export const bindLmsCourse = async (journalId: number, provider: LmsProvider, courseId: string) => {
  checkJournal(journalId);
  checkProvider(provider);
  const response = await campusFetch(`lms/journals/${journalId}/course`, {
    method: 'PUT',
    body: JSON.stringify({ provider, courseId }),
  });
  const result = await toResult<LmsJournalState>(response, 'Failed to bind the LMS course');
  revalidatePath(`${LMS_SYNC_PATH}/${journalId}`);
  return result;
};

/** Writes nothing. Without settings, the ones saved with the journal's last sync are used. */
export const previewLmsSync = async (journalId: number, settings?: LmsSyncSettings) => {
  checkJournal(journalId);
  const response = await campusFetch(`lms/journals/${journalId}/preview`, {
    method: 'POST',
    body: JSON.stringify({ settings: settings ?? null }),
  });
  return toResult<LmsSyncPreview>(response, 'Failed to preview the LMS sync');
};

export const applyLmsSync = async (journalId: number, settings: LmsSyncSettings, fingerprint: string) => {
  checkJournal(journalId);
  const response = await campusFetch(`lms/journals/${journalId}/apply`, {
    method: 'POST',
    body: JSON.stringify({ settings, fingerprint }),
  });
  const result = await toResult<LmsSyncResult>(response, 'Failed to apply the LMS sync');
  revalidatePath(`${LMS_SYNC_PATH}/${journalId}`);
  return result;
};
