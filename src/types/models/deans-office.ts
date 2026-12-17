import { type EntityIdName } from '@/types/models/entity-id-name';

export interface DeansOfficeStudentSearchResult extends EntityIdName {
  groupId: number | null;
}

export interface DeansOfficeOptions {
  faculties: EntityIdName[];
  departments: EntityIdName[];
  periodTypes: EntityIdName[];
}

export interface DeansOfficeGroupCount {
  groupName: string;
  department: string;
  course: number;
  studentCount: number;
}

export interface DeansOfficeDiscipline extends EntityIdName {
  attestationSemester: number | null;
  lecturers: string[];
  groupNames: string[];
}

export interface DeansOfficeReportRow {
  course: number;
  // This report returns the degree display name from DcOKR, not an EducationLevel code.
  educationLevel: string;
  groupCount: number;
  studentCount: number;
  attestedCount: number;
  notAttestedCount: number;
  oneOrTwoFailuresCount: number;
  threeOrMoreFailuresCount: number;
}
