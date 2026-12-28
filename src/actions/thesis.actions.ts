'use server';

import { revalidatePath } from 'next/cache';
import qs from 'query-string';

import { campusFetch } from '@/lib/client';
import { parseContentDispositionFilename } from '@/lib/utils';
import {
  CreateThesisCampaignPayload,
  ThesisActionFailure,
  ThesisActionResult,
  ThesisBoard,
  ThesisBoardPayload,
  ThesisBulkMarkResult,
  ThesisCampaign,
  ThesisCampaignDates,
  ThesisChoiceView,
  ThesisCuratedCampaign,
  ThesisDepartment,
  ThesisFile,
  ThesisItemSettings,
  ThesisMarkState,
  ThesisOrderPayload,
  ThesisStudentMark,
  ThesisStaffMember,
  ThesisSupervisedCampaign,
  ThesisSupervisor,
  ThesisWorkCard,
  ThesisWorkSummary,
} from '@/types/models/thesis';

// The route of the staff module, so that its nested campaign pages are revalidated too.
const THESIS_LECTURER_ROUTE = '/[locale]/(private)/module/thesislecturer';
/** The supervisor's private notes are shown on the student's card only. */
const THESIS_CARD_ROUTE = `${THESIS_LECTURER_ROUTE}/[id]/students/[studentId]`;
const THESIS_STUDENT_ROUTE = '/[locale]/(private)/module/thesis';

/** The campaign is unknown or the user may not see it. */
const NOT_VISIBLE = [403, 404];

/** `null` when the API answers with one of the `nullOn` statuses. */
async function read<T>(url: string, failure: string): Promise<T>;
async function read<T>(url: string, failure: string, nullOn: number[]): Promise<T | null>;
async function read<T>(url: string, failure: string, nullOn: number[] = []): Promise<T | null> {
  const response = await campusFetch<T>(url);
  if (nullOn.includes(response.status)) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`${failure}: ${response.status} ${response.statusText}`);
  }
  return (await response.json()) as T;
}

/** A broken rule comes as 400 with its code; anything else that failed is thrown. */
const failureOf = async (response: Response, failure: string): Promise<ThesisActionFailure> => {
  if (response.status === 400) {
    const body = (await response.json().catch(() => null)) as { code?: string; count?: number | null } | null;
    if (body?.code) {
      return { ok: false, code: body.code, count: body.count ?? null };
    }
  }
  throw new Error(`${failure}: ${response.status} ${response.statusText}`);
};

const send = async (
  method: 'POST' | 'PUT' | 'DELETE',
  url: string,
  failure: string,
  body?: unknown,
  route: string = THESIS_LECTURER_ROUTE,
): Promise<ThesisActionResult> => {
  const response = await campusFetch(url, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    return failureOf(response, failure);
  }
  revalidatePath(route, 'layout');
  return { ok: true };
};

/** A file the API builds, with the name it gives in Content-Disposition. */
const readFile = async (url: string, failure: string): Promise<ThesisActionResult<ThesisFile>> => {
  const response = await campusFetch(url, { headers: { Accept: '*/*' } });
  if (!response.ok) {
    return failureOf(response, failure);
  }
  return {
    ok: true,
    file: await response.blob(),
    fileName: parseContentDispositionFilename(response.headers.get('Content-Disposition') ?? ''),
  };
};

export const getThesisDepartments = async (): Promise<ThesisDepartment[]> =>
  read<ThesisDepartment[]>('thesis/departments', 'Failed to fetch thesis departments');

export const getThesisCampaigns = async (): Promise<ThesisCampaign[]> =>
  read<ThesisCampaign[]>('thesis/campaigns', 'Failed to fetch thesis campaigns');

/** Route ids arrive as strings from the URL; they are sent as given and the API answers 404 for a bad one. */
type RouteId = string | number;

const campaignUrl = (campaignId: RouteId, path: string) => `thesis/campaigns/${encodeURIComponent(campaignId)}/${path}`;

export const getThesisCampaignWorks = async (campaignId: RouteId): Promise<ThesisWorkSummary[] | null> =>
  read<ThesisWorkSummary[]>(campaignUrl(campaignId, 'works'), 'Failed to fetch thesis works', NOT_VISIBLE);

export const getThesisSupervisors = async (campaignId: RouteId): Promise<ThesisSupervisor[] | null> =>
  read<ThesisSupervisor[]>(campaignUrl(campaignId, 'supervisors'), 'Failed to fetch thesis supervisors', NOT_VISIBLE);

export const getThesisStaff = async (campaignId: RouteId): Promise<ThesisStaffMember[] | null> =>
  read<ThesisStaffMember[]>(campaignUrl(campaignId, 'staff'), 'Failed to fetch the department staff', NOT_VISIBLE);

export const getThesisCard = async (campaignId: RouteId, studentId: RouteId): Promise<ThesisWorkCard | null> =>
  read<ThesisWorkCard>(
    campaignUrl(campaignId, `students/${encodeURIComponent(studentId)}/card`),
    'Failed to fetch the thesis work card',
    NOT_VISIBLE,
  );

export const getThesisMarks = async (campaignId: RouteId): Promise<ThesisStudentMark[] | null> =>
  read<ThesisStudentMark[]>(campaignUrl(campaignId, 'marks'), 'Failed to fetch the thesis marks', NOT_VISIBLE);

export const getThesisBoards = async (campaignId: RouteId): Promise<ThesisBoard[] | null> =>
  read<ThesisBoard[]>(campaignUrl(campaignId, 'boards'), 'Failed to fetch the examination boards', NOT_VISIBLE);

export const getThesisSupervision = async (): Promise<ThesisSupervisedCampaign[]> =>
  read<ThesisSupervisedCampaign[]>('thesis/supervision', 'Failed to fetch the supervised thesis works');

export const getThesisCuratedCampaigns = async (): Promise<ThesisCuratedCampaign[]> =>
  read<ThesisCuratedCampaign[]>('thesis/curator', 'Failed to fetch the curated thesis students');

/** The signed-in student's own card; null when they are no thesis student of an active campaign. */
export const getThesisStudentCard = async (): Promise<ThesisWorkCard | null> =>
  read<ThesisWorkCard>('thesis/my/card', "Failed to fetch the student's thesis card", [204]);

export const getThesisChoice = async (): Promise<ThesisChoiceView> =>
  read<ThesisChoiceView>('thesis/my/choice', "Failed to fetch the student's choice of a supervisor");

export const createThesisCampaign = async (payload: CreateThesisCampaignPayload) =>
  send('POST', 'thesis/campaigns', 'Failed to create the thesis campaign', payload);

export const deleteThesisCampaign = async (id: number) =>
  send('DELETE', `thesis/campaigns/${id}`, 'Failed to delete the thesis campaign');

export const setThesisDefaultQuota = async (campaignId: number, defaultQuota: number | null) =>
  send('PUT', `thesis/campaigns/${campaignId}/default-quota`, 'Failed to set the default plan', { defaultQuota });

/** Adds the supervisor or changes the plan; a null `quota` gives a new supervisor the default plan. */
export const setThesisQuota = async (campaignId: number, supervisorId: number, quota: number | null) =>
  send('PUT', `thesis/campaigns/${campaignId}/supervisors/${supervisorId}`, 'Failed to set the plan of places', {
    quota,
  });

export const removeThesisSupervisor = async (campaignId: number, supervisorId: number) =>
  send('DELETE', `thesis/campaigns/${campaignId}/supervisors/${supervisorId}`, 'Failed to remove the supervisor');

export const assignThesisSupervisor = async (
  campaignId: number,
  studentId: number,
  supervisorId: number,
  comment: string | null,
) =>
  send('PUT', `thesis/campaigns/${campaignId}/students/${studentId}/supervisor`, 'Failed to assign the supervisor', {
    supervisorId,
    comment,
  });

export const unassignThesisSupervisor = async (campaignId: number, studentId: number, comment: string) =>
  send('POST', `thesis/campaigns/${campaignId}/students/${studentId}/unassign`, 'Failed to take the supervisor away', {
    comment,
  });

export const setThesisTopic = async (campaignId: number, studentId: number, topicUk: string, topicEn: string) =>
  send('PUT', `thesis/campaigns/${campaignId}/students/${studentId}/topic`, 'Failed to set the topic', {
    topicUk,
    topicEn,
  });

export const applyThesisOrder = async (campaignId: number, payload: ThesisOrderPayload) =>
  send('POST', `thesis/campaigns/${campaignId}/orders`, 'Failed to apply the order', payload);

/** The submission (DOCX) of the chosen students, or of all with an agreed topic when none are chosen. */
export const getThesisSubmission = async (campaignId: number, studentIds: number[], notOrdered: boolean) =>
  readFile(
    `thesis/campaigns/${campaignId}/submission?${qs.stringify({ studentIds, notOrdered })}`,
    'Failed to export the submission',
  );

/** The campaign summary (XLSX); coordinator only, also for a closed campaign. */
export const getThesisCampaignExport = async (campaignId: number) =>
  readFile(`thesis/campaigns/${campaignId}/export`, 'Failed to export the thesis campaign');

export const closeThesisCampaign = async (campaignId: number) =>
  send('POST', `thesis/campaigns/${campaignId}/close`, 'Failed to close the thesis campaign');

/** `NotDone` takes a mark back; `Returned` needs a comment. */
export const setThesisMark = async (
  campaignId: number,
  studentId: number,
  itemKey: string,
  state: ThesisMarkState,
  comment: string | null,
) =>
  send(
    'PUT',
    `thesis/campaigns/${campaignId}/students/${studentId}/marks/${encodeURIComponent(itemKey)}`,
    'Failed to mark the item',
    { state, comment },
  );

/** The coordinator gives an item one state on several students in one request; a return is one student at a time. */
export const setThesisMarks = async (
  campaignId: number,
  itemKey: string,
  state: Exclude<ThesisMarkState, 'Returned'>,
  studentIds: number[],
): Promise<ThesisActionResult<ThesisBulkMarkResult>> => {
  const response = await campusFetch<ThesisBulkMarkResult>(
    `thesis/campaigns/${campaignId}/marks/${encodeURIComponent(itemKey)}`,
    { method: 'PUT', body: JSON.stringify({ state, studentIds }) },
  );
  if (!response.ok) {
    return failureOf(response, 'Failed to mark the item');
  }
  revalidatePath(THESIS_LECTURER_ROUTE, 'layout');
  return { ok: true, ...((await response.json()) as ThesisBulkMarkResult) };
};

/** Only the listed items change. */
export const setThesisItems = async (campaignId: number, items: ThesisItemSettings[]) =>
  send('PUT', `thesis/campaigns/${campaignId}/items`, 'Failed to save the items of the campaign', { items });

export const addThesisNote = async (campaignId: number, studentId: number, text: string) =>
  send(
    'POST',
    `thesis/campaigns/${campaignId}/students/${studentId}/notes`,
    'Failed to add the note',
    { text },
    THESIS_CARD_ROUTE,
  );

export const updateThesisNote = async (campaignId: number, studentId: number, noteId: number, text: string) =>
  send(
    'PUT',
    `thesis/campaigns/${campaignId}/students/${studentId}/notes/${noteId}`,
    'Failed to save the note',
    { text },
    THESIS_CARD_ROUTE,
  );

export const deleteThesisNote = async (campaignId: number, studentId: number, noteId: number) =>
  send(
    'DELETE',
    `thesis/campaigns/${campaignId}/students/${studentId}/notes/${noteId}`,
    'Failed to delete the note',
    undefined,
    THESIS_CARD_ROUTE,
  );

/** Creates the board without a `boardId`, otherwise changes it. */
export const saveThesisBoard = async (campaignId: number, boardId: number | null, payload: ThesisBoardPayload) =>
  boardId
    ? send('PUT', `thesis/campaigns/${campaignId}/boards/${boardId}`, 'Failed to save the examination board', payload)
    : send('POST', `thesis/campaigns/${campaignId}/boards`, 'Failed to save the examination board', payload);

export const deleteThesisBoard = async (campaignId: number, boardId: number) =>
  send('DELETE', `thesis/campaigns/${campaignId}/boards/${boardId}`, 'Failed to delete the examination board');

/** Puts the student in the queue of a board's day or moves them; without a `position` at the end of the day. */
export const placeThesisDefence = async (
  campaignId: number,
  studentId: number,
  boardId: number,
  date: string,
  position: number | null,
) =>
  send(
    'PUT',
    `thesis/campaigns/${campaignId}/students/${studentId}/defence`,
    'Failed to place the student in the defence queue',
    { boardId, date, position },
  );

export const removeThesisDefence = async (campaignId: number, studentId: number) =>
  send(
    'DELETE',
    `thesis/campaigns/${campaignId}/students/${studentId}/defence`,
    'Failed to take the student out of the defence queue',
  );

/** The window of choice and the topics' deadline; codes R1, R2, E1, PAST_DATE, CHOICE_DATES. */
export const setThesisDates = async (campaignId: number, dates: ThesisCampaignDates) =>
  send('PUT', `thesis/campaigns/${campaignId}/dates`, 'Failed to set the dates of the campaign', dates);

export const closeThesisChoice = async (campaignId: number) =>
  send('POST', `thesis/campaigns/${campaignId}/close-choice`, 'Failed to close the choice of supervisors');

export const acceptThesisApplication = async (campaignId: number, studentId: number) =>
  send(
    'POST',
    `thesis/campaigns/${campaignId}/students/${studentId}/application/accept`,
    'Failed to accept the application',
  );

export const declineThesisApplication = async (campaignId: number, studentId: number, comment: string) =>
  send(
    'POST',
    `thesis/campaigns/${campaignId}/students/${studentId}/application/decline`,
    'Failed to decline the application',
    { comment },
  );

/** `agree: false` returns the topic, which needs a comment. */
export const reviewThesisTopic = async (
  campaignId: number,
  studentId: number,
  agree: boolean,
  comment: string | null,
) =>
  send('POST', `thesis/campaigns/${campaignId}/students/${studentId}/topic-review`, 'Failed to review the topic', {
    agree,
    comment,
  });

export const applyToThesisSupervisor = async (supervisorId: number, message: string | null) =>
  send(
    'POST',
    'thesis/my/application',
    'Failed to apply to the supervisor',
    { supervisorId, message },
    THESIS_STUDENT_ROUTE,
  );

export const cancelThesisApplication = async () =>
  send('DELETE', 'thesis/my/application', 'Failed to cancel the application', undefined, THESIS_STUDENT_ROUTE);

export const proposeThesisTopic = async (topicUk: string, topicEn: string) =>
  send('PUT', 'thesis/my/topic', 'Failed to propose the topic', { topicUk, topicEn }, THESIS_STUDENT_ROUTE);
