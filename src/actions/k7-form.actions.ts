'use server';

import { revalidatePath } from 'next/cache';
import qs from 'query-string';
import { sum } from 'radash';

import { campusFetch } from '@/lib/client';
import {
  CreateK7FormRequestResult,
  CreateK7ReportRequestInput,
  K7_ACHIEVEMENT_WORK_TYPE,
  K7FormFilters,
  K7FormLecturer,
  K7FormPreviewResult,
  K7HtmlPreview,
  K7ReportRequest,
  K7ReportRequestFilter,
  K7ReportRequestDetails,
  RetryK7FormRequestResult,
} from '@/types/models/k7-form';

const GONE = 410;
const CONFLICT = 409;
const TOO_MANY_REQUESTS = 429;
const SERVICE_UNAVAILABLE = 503;
const GENERATION_ENABLED_HEADER = 'K7-Generation-Enabled';

export const getK7FormLecturers = async (departmentId: number): Promise<K7FormLecturer[]> => {
  const url = qs.stringifyUrl({ url: '/k7-form/lecturers', query: { departmentId } });
  const response = await campusFetch<K7FormLecturer[]>(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch K-7 lecturers: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

const normalizeK7FormPreview = (response: K7ReportRequestDetails): K7HtmlPreview => {
  const teachingDisciplines = response.teachingDisciplines ?? [];
  const otherEducationalActivities = response.otherEducationalActivities ?? [];
  const detailedAchievements = response.detailedAchievements ?? [];

  const achievementsByWorkType = Object.groupBy(detailedAchievements, ({ workType }) => workType);
  const scientificAchievements = [
    ...(achievementsByWorkType[K7_ACHIEVEMENT_WORK_TYPE.Scientific] ?? []),
    ...(achievementsByWorkType[K7_ACHIEVEMENT_WORK_TYPE.Article] ?? []),
  ];
  const methodicalAchievements = [
    ...(achievementsByWorkType[K7_ACHIEVEMENT_WORK_TYPE.Methodical] ?? []),
    ...(achievementsByWorkType[K7_ACHIEVEMENT_WORK_TYPE.Syllabus] ?? []),
  ];
  const organizationalAchievements = achievementsByWorkType[K7_ACHIEVEMENT_WORK_TYPE.Organizational] ?? [];
  const otherAchievements = achievementsByWorkType[K7_ACHIEVEMENT_WORK_TYPE.Other] ?? [];

  const educationalHours =
    sum(teachingDisciplines, ({ totalVolume }) => totalVolume) +
    sum(otherEducationalActivities, ({ grandTotal }) => grandTotal);
  const methodicalHours = sum(methodicalAchievements, ({ hoursUsed }) => hoursUsed);
  const organizationalHours = sum(organizationalAchievements, ({ hoursUsed }) => hoursUsed);

  // The reporting limits of the time norms trim the credited totals without touching the rows.
  // Reading them here is what keeps this preview and the generated document in agreement; before
  // it, the screen showed raw totals while the downloaded file showed capped ones.
  const scientificWorkCap = response.scientificWorkCap ?? null;
  const otherWorkCap = response.otherWorkCap ?? null;
  const scientificHours =
    sum(scientificAchievements, ({ hoursUsed }) => hoursUsed) - (scientificWorkCap?.exceededHours ?? 0);
  const otherHours = otherWorkCap?.creditedHours ?? sum(otherAchievements, ({ hoursUsed }) => hoursUsed);

  return {
    header: response.header,
    section1: { teachingDisciplines, otherEducationalActivities },
    section2: scientificAchievements,
    section3: methodicalAchievements,
    section4: organizationalAchievements,
    section5: otherAchievements,
    section6: {
      educationalHours,
      scientificHours,
      methodicalHours,
      organizationalHours,
      otherHours,
      totalHours: educationalHours + scientificHours + methodicalHours + organizationalHours + otherHours,
    },
    caps: {
      scientific: scientificWorkCap,
      otherDuties: otherWorkCap,
    },
  };
};

export const getK7FormFilters = async (targetAccountId?: number): Promise<K7FormFilters> => {
  const url = qs.stringifyUrl({ url: '/k7-form/filters', query: { targetAccountId } });
  const response = await campusFetch<Omit<K7FormFilters, 'generationEnabled'>>(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch K-7 filters: ${response.status} ${response.statusText}`);
  }

  return {
    ...(await response.json()),
    generationEnabled: response.headers.get(GENERATION_ENABLED_HEADER) !== 'false',
  };
};

export const getK7FormRequests = async ({
  all = false,
  ...query
}: K7ReportRequestFilter & { all?: boolean }): Promise<K7ReportRequest[]> => {
  const url = qs.stringifyUrl({ url: `/k7-form/requests${all ? '/all' : ''}`, query });
  const response = await campusFetch<K7ReportRequest[]>(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch K-7 requests: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

// The backend allows one report per lecturer every few minutes; it answers 429 with a message
// that is ready to show and a Retry-After header.
const readThrottled = async (response: Response) => {
  const retryAfter = Number(response.headers.get('Retry-After'));
  const body = (await response.json().catch(() => null)) as { message?: string } | null;

  return {
    outcome: 'throttled' as const,
    message: body?.message ?? null,
    retryAfterSeconds: Number.isFinite(retryAfter) ? retryAfter : null,
  };
};

export const createK7FormRequest = async (input: CreateK7ReportRequestInput): Promise<CreateK7FormRequestResult> => {
  const response = await campusFetch<K7ReportRequest>('/k7-form/requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (response.status === SERVICE_UNAVAILABLE && response.headers.get(GENERATION_ENABLED_HEADER) === 'false') {
    return { outcome: 'paused' };
  }

  if (response.status === TOO_MANY_REQUESTS) {
    return readThrottled(response);
  }

  if (!response.ok) {
    throw new Error(`Failed to create K-7 request: ${response.status} ${response.statusText}`);
  }

  const request = await response.json();
  // The dashboard scopes are separate pages under the same route layout.
  revalidatePath('/[locale]/(private)/module/k7-form', 'layout');

  return { outcome: 'created', request };
};

export const retryK7FormRequest = async (requestId: string): Promise<RetryK7FormRequestResult> => {
  const response = await campusFetch<K7ReportRequest>(`/k7-form/requests/${requestId}/retry`, { method: 'POST' });

  if (response.status === SERVICE_UNAVAILABLE && response.headers.get(GENERATION_ENABLED_HEADER) === 'false') {
    return { outcome: 'paused' };
  }

  if (response.status === TOO_MANY_REQUESTS) {
    return readThrottled(response);
  }

  // 409 means the request is already waiting in the queue, which is what a retry asks for.
  if (!response.ok && response.status !== CONFLICT) {
    throw new Error(`Failed to retry K-7 request: ${response.status} ${response.statusText}`);
  }

  // The dashboard scopes are separate pages under the same route layout.
  revalidatePath('/[locale]/(private)/module/k7-form', 'layout');

  return { outcome: 'queued' };
};

export const getK7FormPreview = async (requestId: string): Promise<K7FormPreviewResult> => {
  const response = await campusFetch<K7ReportRequestDetails>(`/k7-form/requests/${requestId}`);

  if (response.status === GONE) {
    return { outcome: 'outdated' };
  }

  if (response.status === CONFLICT) {
    return { outcome: 'notReady' };
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch K-7 preview: ${response.status} ${response.statusText}`);
  }

  return { outcome: 'available', preview: normalizeK7FormPreview(await response.json()) };
};

export const getK7FormPdf = async (requestId: string): Promise<Blob> => {
  // The endpoint serves the stored document as-is, so the format comes from the response rather
  // than being demanded up front.
  const response = await campusFetch(`/k7-form/requests/${requestId}/download`, {
    headers: { Accept: '*/*' },
  });

  if (!response.ok) {
    throw new Error(`Failed to download K-7 PDF: ${response.status} ${response.statusText}`);
  }

  return response.blob();
};
