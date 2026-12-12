'use server';

import { revalidatePath } from 'next/cache';

import { campusFetch } from '@/lib/client';
import {
  CreateThesisCampaignPayload,
  ThesisActionResult,
  ThesisBoard,
  ThesisBoardPayload,
  ThesisCampaign,
  ThesisCampaignDates,
  ThesisCampaignWorks,
  ThesisChoiceView,
  ThesisCuratorView,
  ThesisDepartment,
  ThesisDepartmentStaff,
  ThesisImportReport,
  ThesisItemSettings,
  ThesisMarkState,
  ThesisOrderPayload,
  ThesisStudentMark,
  ThesisStudentView,
  ThesisSupervisedCampaign,
  ThesisSupervisor,
  ThesisWorkCard,
} from '@/types/models/thesis';

// The route of the staff module, so that its nested campaign pages are revalidated too.
const THESIS_LECTURER_ROUTE = '/[locale]/(private)/module/thesislecturer';
const THESIS_STUDENT_ROUTE = '/[locale]/(private)/module/thesis';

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

/** `null` when the campaign is unknown or the user may not see it. */
const readCampaignPart = async <T>(url: string, failure: string): Promise<T | null> => {
  const response = await campusFetch<T>(url);
  if (response.status === 403 || response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`${failure}: ${response.status} ${response.statusText}`);
  }
  return (await response.json()) as T;
};

export const getThesisCampaignWorks = async (id: number): Promise<ThesisCampaignWorks | null> =>
  readCampaignPart<ThesisCampaignWorks>(`thesis/campaigns/${id}/works`, 'Failed to fetch thesis works');

export const getThesisSupervisors = async (id: number): Promise<ThesisSupervisor[] | null> =>
  readCampaignPart<ThesisSupervisor[]>(`thesis/campaigns/${id}/supervisors`, 'Failed to fetch thesis supervisors');

export const getThesisStaff = async (id: number): Promise<ThesisDepartmentStaff | null> =>
  readCampaignPart<ThesisDepartmentStaff>(`thesis/campaigns/${id}/staff`, 'Failed to fetch the department staff');

export const getThesisCard = async (campaignId: number, studentId: number): Promise<ThesisWorkCard | null> =>
  readCampaignPart<ThesisWorkCard>(
    `thesis/campaigns/${campaignId}/students/${studentId}/card`,
    'Failed to fetch the thesis work card',
  );

export const getThesisMarks = async (campaignId: number): Promise<ThesisStudentMark[] | null> =>
  readCampaignPart<ThesisStudentMark[]>(`thesis/campaigns/${campaignId}/marks`, 'Failed to fetch the thesis marks');

export const getThesisBoards = async (campaignId: number): Promise<ThesisBoard[] | null> =>
  readCampaignPart<ThesisBoard[]>(`thesis/campaigns/${campaignId}/boards`, 'Failed to fetch the examination boards');

export const getThesisSupervision = async (): Promise<ThesisSupervisedCampaign[]> =>
  read<ThesisSupervisedCampaign[]>('thesis/supervision', 'Failed to fetch the supervised thesis works');

export const getThesisCuratorView = async (): Promise<ThesisCuratorView> =>
  read<ThesisCuratorView>('thesis/curator', 'Failed to fetch the curated thesis students');

/** The signed-in student's own card; null when they are no thesis student of an active campaign. */
export const getThesisStudentCard = async (): Promise<ThesisWorkCard | null> => {
  const response = await campusFetch<ThesisWorkCard>('thesis/my/card');
  if (response.status === 204) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Failed to fetch the student's thesis card: ${response.status} ${response.statusText}`);
  }
  return (await response.json()) as ThesisWorkCard;
};

export const getThesisStudentView = async (): Promise<ThesisStudentView> =>
  read<ThesisStudentView>('thesis/my', 'Failed to fetch the thesis student view');

export const getThesisChoice = async (): Promise<ThesisChoiceView> =>
  read<ThesisChoiceView>('thesis/my/choice', "Failed to fetch the student's choice of a supervisor");

const toResult = async (
  response: Response,
  failure: string,
  route: string = THESIS_LECTURER_ROUTE,
): Promise<ThesisActionResult> => {
  if (response.ok) {
    revalidatePath(route, 'layout');
    return { ok: true };
  }

  if (response.status === 400) {
    const body = (await response.json().catch(() => null)) as { code?: string; count?: number | null } | null;
    if (body?.code) {
      return { ok: false, code: body.code, count: body.count ?? null };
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

export const setThesisDefaultQuota = async (campaignId: number, defaultQuota: number | null) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/default-quota`, {
    method: 'PUT',
    body: JSON.stringify({ defaultQuota }),
  });
  return toResult(response, 'Failed to set the default plan');
};

/** Adds the supervisor or changes the plan; a null `quota` gives a new supervisor the default plan. */
export const setThesisQuota = async (campaignId: number, supervisorId: number, quota: number | null) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/supervisors/${supervisorId}`, {
    method: 'PUT',
    body: JSON.stringify({ quota }),
  });
  return toResult(response, 'Failed to set the plan of places');
};

export const removeThesisSupervisor = async (campaignId: number, supervisorId: number) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/supervisors/${supervisorId}`, {
    method: 'DELETE',
  });
  return toResult(response, 'Failed to remove the supervisor');
};

export const assignThesisSupervisor = async (
  campaignId: number,
  studentId: number,
  supervisorId: number,
  comment: string | null,
) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/students/${studentId}/supervisor`, {
    method: 'PUT',
    body: JSON.stringify({ supervisorId, comment }),
  });
  return toResult(response, 'Failed to assign the supervisor');
};

export const unassignThesisSupervisor = async (campaignId: number, studentId: number, comment: string) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/students/${studentId}/unassign`, {
    method: 'POST',
    body: JSON.stringify({ comment }),
  });
  return toResult(response, 'Failed to take the supervisor away');
};

export const setThesisTopic = async (campaignId: number, studentId: number, topicUk: string, topicEn: string) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/students/${studentId}/topic`, {
    method: 'PUT',
    body: JSON.stringify({ topicUk, topicEn }),
  });
  return toResult(response, 'Failed to set the topic');
};

export const applyThesisOrder = async (campaignId: number, payload: ThesisOrderPayload) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/orders`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return toResult(response, 'Failed to apply the order');
};

/** The submission (DOCX) of the chosen students, or of all with an agreed topic when none are chosen. */
export const getThesisSubmission = async (
  campaignId: number,
  studentIds: number[],
  notOrdered: boolean,
): Promise<{ ok: true; file: Blob } | { ok: false; code: string; count: number | null }> => {
  const query = new URLSearchParams({ notOrdered: String(notOrdered) });
  studentIds.forEach((id) => query.append('studentIds', String(id)));
  const response = await campusFetch(`thesis/campaigns/${campaignId}/submission?${query}`, {
    headers: { Accept: '*/*' },
  });
  if (response.ok) {
    return { ok: true, file: await response.blob() };
  }

  const result = await toResult(response, 'Failed to export the submission');
  return result.ok ? { ok: false, code: 'UNKNOWN', count: null } : result;
};

/** The campaign summary (XLSX); coordinator only, also for a closed campaign. */
export const getThesisCampaignExport = async (campaignId: number): Promise<Blob> => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/export`, { headers: { Accept: '*/*' } });
  if (!response.ok) {
    throw new Error(`Failed to export the thesis campaign: ${response.status} ${response.statusText}`);
  }
  return response.blob();
};

export const closeThesisCampaign = async (campaignId: number): Promise<ThesisActionResult> => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/close`, { method: 'POST' });
  return toResult(response, 'Failed to close the thesis campaign');
};

/** `NotDone` takes a mark back; `Returned` needs a comment. */
export const setThesisMark = async (
  campaignId: number,
  studentId: number,
  itemKey: string,
  state: ThesisMarkState,
  comment: string | null,
) => {
  const response = await campusFetch(
    `thesis/campaigns/${campaignId}/students/${studentId}/marks/${encodeURIComponent(itemKey)}`,
    { method: 'PUT', body: JSON.stringify({ state, comment }) },
  );
  return toResult(response, 'Failed to mark the item');
};

/** Only the listed items change. */
export const setThesisItems = async (campaignId: number, items: ThesisItemSettings[]) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/items`, {
    method: 'PUT',
    body: JSON.stringify({ items }),
  });
  return toResult(response, 'Failed to save the items of the campaign');
};

export const addThesisNote = async (campaignId: number, studentId: number, text: string) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/students/${studentId}/notes`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
  return toResult(response, 'Failed to add the note');
};

export const updateThesisNote = async (campaignId: number, studentId: number, noteId: number, text: string) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/students/${studentId}/notes/${noteId}`, {
    method: 'PUT',
    body: JSON.stringify({ text }),
  });
  return toResult(response, 'Failed to save the note');
};

export const deleteThesisNote = async (campaignId: number, studentId: number, noteId: number) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/students/${studentId}/notes/${noteId}`, {
    method: 'DELETE',
  });
  return toResult(response, 'Failed to delete the note');
};

/** Creates the board without a `boardId`, otherwise changes it. */
export const saveThesisBoard = async (campaignId: number, boardId: number | null, payload: ThesisBoardPayload) => {
  const response = await campusFetch(
    boardId ? `thesis/campaigns/${campaignId}/boards/${boardId}` : `thesis/campaigns/${campaignId}/boards`,
    { method: boardId ? 'PUT' : 'POST', body: JSON.stringify(payload) },
  );
  return toResult(response, 'Failed to save the examination board');
};

export const deleteThesisBoard = async (campaignId: number, boardId: number) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/boards/${boardId}`, { method: 'DELETE' });
  return toResult(response, 'Failed to delete the examination board');
};

/** Puts the student in the queue of a board's day or moves them; without a `position` at the end of the day. */
export const placeThesisDefence = async (
  campaignId: number,
  studentId: number,
  boardId: number,
  date: string,
  position: number | null,
) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/students/${studentId}/defence`, {
    method: 'PUT',
    body: JSON.stringify({ boardId, date, position }),
  });
  return toResult(response, 'Failed to place the student in the defence queue');
};

export const removeThesisDefence = async (campaignId: number, studentId: number) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/students/${studentId}/defence`, {
    method: 'DELETE',
  });
  return toResult(response, 'Failed to take the student out of the defence queue');
};

/** The window of choice and the topics' deadline; codes R1, R2, E1, PAST_DATE, CHOICE_DATES. */
export const setThesisDates = async (campaignId: number, dates: ThesisCampaignDates) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/dates`, {
    method: 'PUT',
    body: JSON.stringify(dates),
  });
  return toResult(response, 'Failed to set the dates of the campaign');
};

export const closeThesisChoice = async (campaignId: number) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/close-choice`, { method: 'POST' });
  return toResult(response, 'Failed to close the choice of supervisors');
};

export const acceptThesisApplication = async (campaignId: number, studentId: number) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/students/${studentId}/application/accept`, {
    method: 'POST',
  });
  return toResult(response, 'Failed to accept the application');
};

export const declineThesisApplication = async (campaignId: number, studentId: number, comment: string) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/students/${studentId}/application/decline`, {
    method: 'POST',
    body: JSON.stringify({ comment }),
  });
  return toResult(response, 'Failed to decline the application');
};

/** `agree: false` returns the topic, which needs a comment. */
export const reviewThesisTopic = async (
  campaignId: number,
  studentId: number,
  agree: boolean,
  comment: string | null,
) => {
  const response = await campusFetch(`thesis/campaigns/${campaignId}/students/${studentId}/topic-review`, {
    method: 'POST',
    body: JSON.stringify({ agree, comment }),
  });
  return toResult(response, 'Failed to review the topic');
};

export const applyToThesisSupervisor = async (supervisorId: number, message: string | null) => {
  const response = await campusFetch('thesis/my/application', {
    method: 'POST',
    body: JSON.stringify({ supervisorId, message }),
  });
  return toResult(response, 'Failed to apply to the supervisor', THESIS_STUDENT_ROUTE);
};

export const cancelThesisApplication = async () => {
  const response = await campusFetch('thesis/my/application', { method: 'DELETE' });
  return toResult(response, 'Failed to cancel the application', THESIS_STUDENT_ROUTE);
};

export const proposeThesisTopic = async (topicUk: string, topicEn: string) => {
  const response = await campusFetch('thesis/my/topic', {
    method: 'PUT',
    body: JSON.stringify({ topicUk, topicEn }),
  });
  return toResult(response, 'Failed to propose the topic', THESIS_STUDENT_ROUTE);
};

const XLSX_CONTENT_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/**
 * The department's spreadsheet (XLSX) checked against the campaign, or transferred when `apply` is set (FR-13).
 * The form holds `file` and, when the sheet has topics of an order, `orderNumber` and `orderDate`.
 */
export const importThesisSpreadsheet = async (
  campaignId: number,
  form: FormData,
  apply: boolean,
): Promise<{ ok: true; report: ThesisImportReport } | { ok: false; code: string; count: number | null }> => {
  const file = form.get('file');
  if (!(file instanceof File)) {
    throw new Error('The spreadsheet is missing');
  }

  const query = new URLSearchParams({ apply: String(apply) });
  const orderNumber = form.get('orderNumber');
  const orderDate = form.get('orderDate');
  if (typeof orderNumber === 'string' && orderNumber.trim()) {
    query.set('orderNumber', orderNumber.trim());
  }
  if (typeof orderDate === 'string' && orderDate) {
    query.set('orderDate', orderDate);
  }

  const response = await campusFetch(`thesis/campaigns/${campaignId}/import?${query}`, {
    method: 'POST',
    headers: { 'Content-Type': XLSX_CONTENT_TYPE },
    body: await file.arrayBuffer(),
  });
  if (response.ok) {
    if (apply) {
      revalidatePath(THESIS_LECTURER_ROUTE, 'layout');
    }
    return { ok: true, report: (await response.json()) as ThesisImportReport };
  }

  const result = await toResult(response, 'Failed to import the spreadsheet');
  return result.ok ? { ok: false, code: 'UNKNOWN', count: null } : result;
};
