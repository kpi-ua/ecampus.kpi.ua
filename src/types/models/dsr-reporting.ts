import { type EducationLevel } from '@/types/enums/education-level';
import { type MasterProgramType } from '@/types/enums/master-program-type';
import { type EntityIdName } from '@/types/models/entity-id-name';

interface DsrReportRow {
  faculty: EntityIdName;
  facultyAbbreviation: string;
  course: number;
  educationLevel: EducationLevel | null;
  masterProgramType: MasterProgramType | null;
}

export interface DsrStudentCountResponse extends DsrReportRow {
  studentCount: number;
}

export interface DsrAttestationResult extends DsrReportRow {
  fullyAttestedCount: number;
  fullyUnattestedCount: number;
  threeOrMoreFailuresCount: number;
}

export interface DsrDisciplineGroupCount extends DsrReportRow {
  count: number;
}

export interface DsrDisciplineGroup {
  discipline: EntityIdName;
  group: EntityIdName;
}

export interface DsrStudentCount {
  faculty: string;
  facultyAbbreviation: string;
  course: number;
  educationLevel: EducationLevel | null;
  masterProgramType: MasterProgramType | null;
  studentCount: number;
  facultyId: number | null;
  disciplineAndGroup: string | null;
}

export enum DsrAttestationReport {
  FullyAttested = 'FullyAttested',
  FullyUnattested = 'FullyUnattested',
  ThreeOrMoreFailures = 'ThreeOrMoreFailures',
  MissingWorkload = 'MissingWorkload',
  MissingAttestation = 'MissingAttestation',
}
