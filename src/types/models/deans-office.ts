import { type EducationLevel } from '@/types/enums/education-level';
import { type MasterProgramType } from '@/types/enums/master-program-type';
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
  educationLevel: EducationLevel | null;
  masterProgramType: MasterProgramType | null;
  groupCount: number;
  studentCount: number;
  attestedCount: number;
  notAttestedCount: number;
  oneOrTwoFailuresCount: number;
  threeOrMoreFailuresCount: number;
}
