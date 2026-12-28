export const THESIS_LEVELS = ['Bachelor', 'Master'] as const;

export type ThesisLevel = (typeof THESIS_LEVELS)[number];

export type ThesisCampaignState = 'Active' | 'Archived';

export const THESIS_ITEM_SECTIONS = ['Progress', 'Admission'] as const;

export type ThesisItemSection = (typeof THESIS_ITEM_SECTIONS)[number];

export type ThesisItemMarker = 'Supervisor' | 'Coordinator';

export interface ThesisCampaignItem {
  key: string;
  name: string;
  nameEn: string;
  section: ThesisItemSection;
  markedBy: ThesisItemMarker;
  deadline: string | null;
  required: boolean;
}

/** `studyYear` is the first year of the academic year: 2026 is 2026/2027. */
export interface ThesisCampaign {
  id: number;
  departmentId: number;
  departmentName: string;
  studyYear: number;
  level: ThesisLevel;
  state: ThesisCampaignState;
  items: ThesisCampaignItem[];
  /** The plan of places offered to a supervisor added to the campaign. */
  defaultQuota: number | null;
  createdAt: string;
  /** When the coordinator closed the campaign; null while it is active. */
  closedAt: string | null;
  /** The start of the students' choice of a supervisor, Kyiv time at 00:00:00; null: no window. */
  choiceDateStart: string | null;
  /** The inclusive end of the choice, at 23:59:59, or the moment the coordinator closed it early. */
  choiceDateEnd: string | null;
  /** The inclusive end of the students' topics, at 23:59:59; null: students propose no topics. */
  topicDateEnd: string | null;
}

/** The dates the coordinator enters, YYYY-MM-DD; null clears a date. */
export interface ThesisCampaignDates {
  choiceDateStart: string | null;
  choiceDateEnd: string | null;
  topicDateEnd: string | null;
}

/** A department the user coordinates (`canManage`) or heads. */
export interface ThesisDepartment {
  id: number;
  name: string;
  canManage: boolean;
}

export const THESIS_ASSIGNMENT_STATES = ['None', 'Pending', 'Assigned'] as const;

export type ThesisAssignmentState = (typeof THESIS_ASSIGNMENT_STATES)[number];

export const THESIS_TOPIC_STATES = ['None', 'Proposed', 'Returned', 'Agreed', 'Ordered'] as const;

/** `Agreed` is ready for the submission; `Ordered` carries the order's wording, number and date. */
export type ThesisTopicState = (typeof THESIS_TOPIC_STATES)[number];

export interface ThesisTopic {
  state: ThesisTopicState;
  uk: string | null;
  en: string | null;
  /** The supervisor's comment on a returned topic. */
  comment: string | null;
  orderNumber: string | null;
  orderDate: string | null;
}

/** A row of the campaign's list of works; `workId` is null until the first action on the student. */
export interface ThesisWorkSummary {
  workId: number | null;
  /** The student's Campus user account. */
  studentId: number;
  deanStudentId: string | null;
  fullName: string;
  groupName: string;
  supervisorId: number | null;
  supervisorName: string | null;
  assignmentState: ThesisAssignmentState;
  /** When the student applied; set only while the application awaits the supervisor. */
  appliedAt: string | null;
  topic: ThesisTopic;
  /** Items marked done or «not needed». */
  itemsDone: number;
  /** null when the department marked no item as required: the state is then not shown. */
  admission: ThesisAdmission | null;
  /** null: not in the defence queue. */
  defence: ThesisDefence | null;
  /** False for a student who has a work but is no longer among the department's thesis students. */
  inStudyPlan: boolean;
}

export interface ThesisSupervisor {
  userAccountId: number;
  fullName: string;
  quota: number;
  assigned: number;
  free: number;
}

export interface ThesisStaffMember {
  userAccountId: number;
  fullName: string;
  position: string;
}

/** Without a wording the order approves the student's current topic. */
export interface ThesisOrderItem {
  studentId: number;
  topicUk: string | null;
  topicEn: string | null;
}

export interface ThesisOrderPayload {
  number: string;
  /** YYYY-MM-DD */
  date: string;
  items: ThesisOrderItem[];
}

/** Computed from the marks: every item required for admission is done or not needed. */
export interface ThesisAdmission {
  admitted: boolean;
  /** The keys of the required items not yet done. */
  missing: string[];
}

export interface ThesisBoard {
  id: number;
  number: string;
  members: string | null;
  /** YYYY-MM-DD, in order. */
  dates: string[];
}

export interface ThesisDefence {
  boardId: number;
  boardNumber: string;
  /** YYYY-MM-DD */
  date: string;
  /** The place in that day's queue, from 1. */
  position: number;
}

/** A session day of a board. */
export type ThesisDefenceDay = Pick<ThesisDefence, 'boardId' | 'date'>;

export interface ThesisBoardPayload {
  number: string;
  members: string | null;
  dates: string[];
}

export const THESIS_MARK_STATES = ['NotDone', 'Done', 'Returned', 'NotNeeded'] as const;

export type ThesisMarkState = (typeof THESIS_MARK_STATES)[number];

/** The current mark of an item, with the author and date of the last change. */
export interface ThesisMark {
  itemKey: string;
  state: ThesisMarkState;
  /** Why the item was returned. */
  comment: string | null;
  markedBy: number;
  markedByName: string;
  markedAt: string;
}

export interface ThesisStudentMark {
  studentId: number;
  mark: ThesisMark;
}

/** `marked` counts the students that already had the state; `skipped`, those the coordinator may not mark so. */
export interface ThesisBulkMarkResult {
  marked: number;
  skipped: number;
}

/** `canMark`: the viewer's own item in an active campaign. «Not needed» is for `access.canManage`, on any item. */
export interface ThesisCardItem {
  item: ThesisCampaignItem;
  /** null: never marked. */
  mark: ThesisMark | null;
  canMark: boolean;
}

export interface ThesisNote {
  id: number;
  text: string;
  createdAt: string;
  updatedAt: string | null;
}

/** `kind` is `topic` or `assignment`; the values are JSON of the topic or of the assignment before and after. */
export interface ThesisEvent {
  kind: string;
  oldValue: string | null;
  newValue: string | null;
  comment: string | null;
  imported: boolean;
  createdBy: number;
  createdByName: string;
  createdAt: string;
}

/** The values of a `topic` event of the work's history. */
export interface ThesisTopicEventValue {
  state: ThesisTopicState;
  uk: string | null;
  en: string | null;
  orderNumber: string | null;
  orderDate: string | null;
}

/** The values of an `assignment` event; `supervisorName` is added by the API when it reads the history. */
export interface ThesisAssignmentEventValue {
  state: ThesisAssignmentState;
  supervisorId: number | null;
  supervisorName?: string;
  byDepartment?: boolean;
}

export interface ThesisCardAccess {
  /** The coordinator of an active campaign: changes the supervisor and the topic, sets «not needed». */
  canManage: boolean;
  /** The student's current supervisor in an active campaign. */
  canWriteNotes: boolean;
  /** The student with a supervisor, until the topics' deadline: proposes a topic or corrects a returned one. */
  canProposeTopic: boolean;
  /** The student's supervisor, while a proposed topic awaits them: agrees or returns it. */
  canReviewTopic: boolean;
}

export interface ThesisWorkCard {
  campaign: ThesisCampaign;
  work: ThesisWorkSummary;
  items: ThesisCardItem[];
  /** The earliest deadline among the items neither done nor «not needed», past ones included. */
  nearestDeadline: string | null;
  /** Changes of the topic and of the supervisor, oldest first. */
  history: ThesisEvent[];
  /** The viewer's own notes; null unless the viewer is the student's current supervisor. */
  notes: ThesisNote[] | null;
  access: ThesisCardAccess;
}

export interface ThesisSupervisedCampaign {
  campaign: ThesisCampaign;
  quota: number;
  assigned: number;
  free: number;
  works: ThesisWorkSummary[];
  /** Students' applications awaiting the supervisor, oldest first. */
  applications: ThesisIncomingApplication[];
}

/** A student's application to the supervisor, awaiting the decision. */
export interface ThesisIncomingApplication {
  studentId: number;
  fullName: string;
  groupName: string;
  message: string | null;
  appliedAt: string;
}

/** Whether the student may apply to a supervisor now, or why not. */
export type ThesisChoiceState = 'Open' | 'NoWindow' | 'NotStarted' | 'Ended' | 'HasSupervisor' | 'HasApplication';

export interface ThesisChoiceSupervisor {
  userAccountId: number;
  fullName: string;
  /** Empty when the employee's record names no position. */
  position: string;
  degree: string | null;
  title: string | null;
  free: number;
}

export interface ThesisApplication {
  supervisorId: number;
  supervisorName: string;
  message: string | null;
  appliedAt: string;
}

export interface ThesisApplicationDecline {
  supervisorName: string;
  comment: string;
  declinedAt: string;
}

/** The student's choice of a supervisor; `supervisors` is filled only while the student may apply. */
export interface ThesisChoiceView {
  campaign: ThesisCampaign | null;
  state: ThesisChoiceState;
  supervisorName: string | null;
  application: ThesisApplication | null;
  /** The student's latest application was declined, and they have applied to no one since. */
  declined: ThesisApplicationDecline | null;
  supervisors: ThesisChoiceSupervisor[];
}

/** The students of the groups the user curates in one active campaign; view only. */
export interface ThesisCuratedCampaign {
  campaign: ThesisCampaign;
  works: ThesisWorkSummary[];
}

export interface ThesisItemSettings {
  key: string;
  /** YYYY-MM-DD */
  deadline: string | null;
  required: boolean;
}

export interface CreateThesisCampaignPayload {
  departmentId: number;
  studyYear: number;
  level: ThesisLevel;
}

/**
 * A broken rule comes back as its code (R3, R4, E4, NO_PLACE, …), so the page can explain it; `count` is the
 * number the message names, such as the students already assigned (R4).
 */
export type ThesisActionFailure = { ok: false; code: string; count: number | null };

/** A file built by the API; `fileName` is the name the API gave it, null when it gave none. */
export interface ThesisFile {
  file: Blob;
  fileName: string | null;
}

/** `T` is what a successful action returns besides `ok`, such as a downloaded file. */
export type ThesisActionResult<T extends object = object> = ({ ok: true } & T) | ThesisActionFailure;
