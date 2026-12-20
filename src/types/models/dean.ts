import { type AttestationResult } from '@/types/enums/attestation-result';
import { type DeanEmployeeStatus } from '@/types/enums/dean-employee-status';
import { type EmploymentType } from '@/types/enums/employment-type';
import { type StudyForm } from '@/types/enums/study-form';
import { type Contact } from '@/types/models/colleague-contact';

export interface Department {
  id: number;
  name: string;
  faculty: string;
  abbreviation: string;
}

export interface Employee {
  id: number;
  fullName: string;
  departmentId: number;
  department: string;
  position: string;
  employment: EmploymentType;
  status: DeanEmployeeStatus | null;
}

export interface StudentDirectoryEntry {
  id: number;
  fullName: string;
  groupName: string;
  course: number;
  educationLevel: string;
}

export interface Responsibility {
  id: number;
  userAccountId: number | null;
  name: string;
  department: string;
  responsiblePerson: string | null;
}

export interface StudentSurvey {
  studyYear: string;
  survey: string;
  lecturer: string;
  submittedAt: string | null;
}

export interface StudentAttestation {
  studyYear: string;
  semester: number;
  discipline: string;
  lecturer: string;
  assessment: string;
  result: AttestationResult | null;
}

export interface StudentMonitoringSheet {
  sheetId: number;
  studyYear: string;
  semester: number;
  discipline: string;
  lecturers: string[];
}

interface StudentMonitoringMark {
  lecturer: string;
  assessment: string;
  assessmentDate: string | null;
  mark: number | null;
}

export interface StudentGradeJournal {
  studentName: string;
  sheetId: number;
  discipline: string;
  marks: StudentMonitoringMark[];
}

export interface StudentRecord {
  fullName: string;
  studyForm?: StudyForm;
  speciality?: string | null;
  specialityCode?: string | null;
  course?: number | null;
  department?: string | null;
  groupName?: string | null;
  surveys: StudentSurvey[];
  attestations: StudentAttestation[];
  monitoringSheets: StudentMonitoringSheet[];
}

export interface SessionResult {
  disciplineName: string;
  studyTypeName: string;
  employeeName: string;
  examDate: string | null;
  mark: string;
}

export interface LecturerSurvey {
  employeeId: number;
  lecturer: string;
  studyYear: string;
  survey: string;
  course: number;
  criterion: string;
  responses: number;
  average: number | null;
  weightedAverage: number | null;
}

export interface LecturerSurveySummary extends Pick<
  LecturerSurvey,
  'employeeId' | 'lecturer' | 'responses' | 'average' | 'weightedAverage'
> {
  details: LecturerSurvey[];
}

export interface PersonnelEmployment {
  fullName: string;
  documentNumber: string | null;
  documentDate: string | null;
  position: string | null;
  positionDateStart: string | null;
  positionDateEnd: string | null;
  workOrgForm: string | null;
  stake: string | null;
}

export interface EmployeeContacts {
  employeeId: number;
  fullName: string;
  workplace: string;
  position: string;
  status: DeanEmployeeStatus | null;
  contractEnd: string | null;
  contacts: Contact[];
}

export interface DeanContactDirectory {
  teachingStaff: EmployeeContacts[];
  otherStaff: EmployeeContacts[];
  researchStaff: EmployeeContacts[];
  supportStaff: EmployeeContacts[];
}
