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

/** `studyPlanAvailable` is false when the study plan could not be read: the lists are then empty. */
export interface ThesisCampaignStudents {
  students: ThesisStudent[];
  unmatched: ThesisStudent[];
  studyPlanAvailable: boolean;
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

/** A broken campaign rule (R3, E4) comes back as its code, so the page can explain it. */
export type ThesisActionResult = { ok: true } | { ok: false; code: string };
