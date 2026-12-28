import type { AttestationResult } from '@/types/enums/attestation-result';

export interface Item {
  id: number;
  name: string;
}

export interface Period {
  id: number;
  studyYear: Item;
  semester: number;
  number: number;
  isOpen: boolean;
  hasEnded: boolean;
  dateStart: string;
  dateEnd: string;
}

export interface Load {
  id: number;
  discipline: Item;
  group: Item;
  department: Item | null;
  responsibleLecturer: Item;
}

interface StudentResult {
  student: Item;
  result: AttestationResult | null;
}

export interface Sheet {
  period: Period;
  canEdit: boolean;
  students: StudentResult[];
}

export interface SemesterOption {
  semester: number;
  studyYear: string;
}

export interface AttestationOptions {
  semesters: SemesterOption[];
  semester: number | null;
  studyYear: string | null;
  loads: Load[];
  load: Load | null;
}

export interface AttestationResults {
  sheets: Sheet[];
  students: Item[];
}

export interface MarkChange {
  period: Period;
  student: Item;
  mark: AttestationResult;
}

export interface ResultColumn {
  period: Period;
  canEdit: boolean;
  results: Map<number, AttestationResult | null>;
}
