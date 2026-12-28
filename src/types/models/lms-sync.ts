export const LMS_PROVIDERS = ['GoogleClassroom', 'Moodle'] as const;

export type LmsProvider = (typeof LMS_PROVIDERS)[number];

export interface LmsProviderState {
  provider: LmsProvider;
  /** The teacher grants access on the platform's own page (Google); otherwise nothing to connect. */
  requiresConsent: boolean;
  connectionRequired: boolean;
}

export interface LmsCourseInfo {
  provider: LmsProvider;
  id: string;
  name: string;
  url: string | null;
}

export interface LmsAssignmentSetting {
  assignmentId: string;
  included: boolean;
  weight: number;
}

export interface LmsStudentLink {
  lmsStudentId: string;
  personalityId: number | null;
}

export interface LmsSyncSettings {
  assignments: LmsAssignmentSetting[];
  maxScore: number | null;
  studentLinks: LmsStudentLink[];
}

export interface LmsJournalState {
  journalId: number;
  /** The credit module the journal belongs to: the old Campus opens the journal by it. */
  monitoringId: number;
  name: string;
  discipline: string;
  group: string | null;
  providers: LmsProviderState[];
  course: LmsCourseInfo | null;
  lastSyncedAt: string | null;
  settings: LmsSyncSettings;
}

/** A journal of the teacher's in the current study year, where a sync can be started. */
export interface LmsJournalSummary {
  journalId: number;
  name: string;
  discipline: string;
  group: string | null;
  course: LmsCourseInfo | null;
  lastSyncedAt: string | null;
}

export type LmsStudentMatch = 'Email' | 'Manual' | 'Ambiguous' | 'NotFound' | 'Excluded' | 'Name';

export interface LmsPreviewStudent {
  lmsStudentId: string;
  fullName: string;
  email: string | null;
  match: LmsStudentMatch;
  personalityId: number | null;
  candidates: number[];
}

export interface LmsJournalStudent {
  personalityId: number;
  fullName: string;
}

export interface LmsPreviewAssignment {
  id: string;
  title: string;
  maxPoints: number | null;
  dueDate: string | null;
  included: boolean;
  weight: number;
}

export type LmsGradeChange = 'Unchanged' | 'New' | 'Changed' | 'KeptManualEdit' | 'NoGrade' | 'Cleared';

export interface LmsPreviewGrade {
  personalityId: number;
  fullName: string;
  current: number | null;
  proposed: number | null;
  change: LmsGradeChange;
}

export interface LmsSyncPreview {
  course: LmsCourseInfo;
  students: LmsPreviewStudent[];
  unmatchedJournalStudents: LmsJournalStudent[];
  assignments: LmsPreviewAssignment[];
  grades: LmsPreviewGrade[];
  maxScore: number | null;
  fingerprint: string;
}

export interface LmsSyncResult {
  written: number;
  kept: number;
  cleared: number;
  syncedAt: string;
}

/** Stable codes of the API; each has a text under `private.lms-sync.error`. */
export type LmsSyncError =
  | 'JournalNotFound'
  | 'NotJournalTeacher'
  | 'ProviderNotConfigured'
  | 'ConnectionRequired'
  | 'InvalidState'
  | 'CourseNotFound'
  | 'CourseUnavailable'
  | 'NotBound'
  | 'InvalidSettings'
  | 'Stale'
  | 'SyncInProgress'
  | 'LmsUnavailable'
  | 'JournalClosed';

export type LmsSyncActionResult<T> = { ok: true; data: T } | { ok: false; error: LmsSyncError };
