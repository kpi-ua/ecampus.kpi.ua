export type ThesisLevel = 'Bachelor' | 'Master';

export type ThesisCampaignState = 'Active' | 'Archived';

export type ThesisItemSection = 'Progress' | 'Admission';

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
}

/** A department the user coordinates (`canManage`) or heads. */
export interface ThesisDepartment {
  id: number;
  name: string;
  canManage: boolean;
}

export interface ThesisStudent {
  deanStudentId: string | null;
  userAccountId: number | null;
  fullName: string;
  groupName: string;
}

export type ThesisAssignmentState = 'None' | 'Pending' | 'Assigned';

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
  /** False for a student who left the study plan; null when the study plan could not be read. */
  inStudyPlan: boolean | null;
}

/** `studyPlanAvailable` is false when the study plan could not be read: only the module's works are listed. */
export interface ThesisCampaignWorks {
  works: ThesisWorkSummary[];
  unmatched: ThesisStudent[];
  studyPlanAvailable: boolean;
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

/** `available` is false when the department's staff could not be read. */
export interface ThesisDepartmentStaff {
  members: ThesisStaffMember[];
  available: boolean;
}

export interface ThesisStudentView {
  campaign: ThesisCampaign | null;
  studyPlanAvailable: boolean;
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
export type ThesisActionResult = { ok: true } | { ok: false; code: string; count: number | null };
