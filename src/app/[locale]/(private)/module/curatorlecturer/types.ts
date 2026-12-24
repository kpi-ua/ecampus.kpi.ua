import { EducationLevel } from '@/types/enums/education-level';
import { StudyForm } from '@/types/enums/study-form';
import { Contact } from '@/types/models/colleague-contact';

import { ATTESTATION_RESULT, GROUP_FILTERS } from './constants';

export type GroupFilterKey = (typeof GROUP_FILTERS)[number];

export type CuratorAttestationResult = (typeof ATTESTATION_RESULT)[keyof typeof ATTESTATION_RESULT];

export interface CuratorGroup {
  groupId: number;
  studyGroupId: number;
  name: string;
  course: number;
  yearId: number;
  departmentId: number;
  departmentName: string;
  departmentAbbreviation: string;
  studyForm: StudyForm;
  educationLevel?: EducationLevel | null;
  studyStartDate?: string | null;
  expectedCompletionDate?: string | null;
  speciality: string;
  groupLeaderStudentId: number | null;
  groupLeaderName: string | null;
  curatorEmployeeId: number | null;
  curatorName: string | null;
}

export interface CuratorStudent {
  studentId: number;
  userAccountId: number;
  fullName: string;
  email: string | null;
  curatorContacts: Contact[];
}

export interface CuratorStudentDetails extends CuratorStudent {
  login: string | null;
  initialPassword: string | null;
  passwordChanged: boolean;
  codeOfHonorSignDate: string | null;
}

export interface CuratorOption {
  id: number;
  name: string;
}

export interface CuratorLecturer {
  employeeId: number;
  userAccountId: number;
  fullName: string;
  department: CuratorOption;
}

export interface CuratorAdministrationData {
  groups: CuratorGroup[];
  lecturers: CuratorLecturer[];
}

export interface CuratorAssignment {
  canEdit: boolean;
  assignmentId: number;
  employeeId: number;
  curatorName: string;
  startDate: string;
  endDate: string | null;
}

export interface CuratorAdminFilters {
  currentYear: CuratorAcademicYear;
  departments: CuratorOption[];
}

export interface CuratorFilters {
  currentYearId: number;
  years: CuratorOption[];
  surveyTerms: CuratorOption[];
  attestations: CuratorOption[];
}

export interface CuratorSurveyRow extends CuratorStudent {
  employeeId: number;
  lecturerName: string;
  discipline: CuratorOption;
  termId: number;
  hasVoted: boolean;
}

export interface CuratorAttestationRow extends CuratorStudent {
  employeeId: number;
  lecturerName: string;
  discipline: CuratorOption;
  semester: number;
  result: CuratorAttestationResult;
  resultEmployeeId?: number | null;
  resultLecturerName?: string | null;
  attestationId: number;
  notAttestedTwice: boolean;
}

export interface CuratorAttestationTotals {
  attested: number;
  notAttested: number;
  notStudying: number;
  missing: number;
}

export interface CuratorStudentAttestationTotals extends CuratorStudent, CuratorAttestationTotals {
  notAttestedTwiceCount: number;
}

export interface CuratorAttestationStudent extends CuratorStudentAttestationTotals {
  results: CuratorAttestationRow[];
}

export interface CuratorStudentAttestationSemester {
  semester: number;
  students: CuratorStudentAttestation[];
}

export interface CuratorDisciplineAttestationSemester {
  semester: number;
  disciplines: CuratorAttestationDiscipline[];
}

export interface CuratorStudentAttestations {
  semesters: CuratorStudentAttestationSemester[];
  summaryStudents: CuratorStudentAttestationTotals[];
}

export interface CuratorDisciplineAttestations {
  semesters: CuratorDisciplineAttestationSemester[];
  summaryStudents: CuratorStudentAttestationTotals[];
}

export interface CuratorAttestationDiscipline extends CuratorAttestationTotals {
  disciplineId: number;
  employeeId: number;
  name: string;
  lecturerName: string;
  notAttestedTwiceCount: number;
  results: CuratorAttestationRow[];
  students: CuratorAttestationStudent[];
}

export interface CuratorPeriodParams {
  yearId?: number;
  semester?: number;
}

export interface CuratorSurveyParams extends CuratorPeriodParams {
  termId?: number;
  employeeId?: number;
}

export interface CuratorAttestationParams extends CuratorPeriodParams {
  attestationId?: number;
}

export interface CuratorStudentAttestation extends CuratorStudentAttestationTotals {
  disciplines: CuratorStudentAttestationDiscipline[];
}

export interface CuratorStudentAttestationDiscipline extends CuratorAttestationTotals {
  disciplineId: number;
  employeeId: number;
  name: string;
  lecturerName: string;
  notAttestedTwice: boolean;
  results: CuratorAttestationRow[];
}

export interface CuratorAcademicYear {
  id: number;
  startDate: string;
  endDate: string;
}
