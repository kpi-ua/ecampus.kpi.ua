import { type EducationLevel } from '@/types/enums/education-level';
import { type MasterProgramType } from '@/types/enums/master-program-type';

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
