import { type EducationLevel } from '@/types/enums/education-level';
import { type MasterProgramType } from '@/types/enums/master-program-type';

export interface DnvrStudentCount {
  faculty: string;
  facultyAbbreviation: string;
  course: number;
  educationLevel: EducationLevel | null;
  masterProgramType: MasterProgramType | null;
  studentCount: number;
  facultyId: number | null;
  disciplineAndGroup: string | null;
}

export enum DnvrAttestationReport {
  FullyAttested = 'FullyAttested',
  FullyUnattested = 'FullyUnattested',
  ThreeOrMoreFailures = 'ThreeOrMoreFailures',
  MissingWorkload = 'MissingWorkload',
  MissingAttestation = 'MissingAttestation',
}
