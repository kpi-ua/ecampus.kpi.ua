export enum BravoVkCheck {
  MissingSex = 'MissingSex',
  MissingBirthDate = 'MissingBirthDate',
  InvalidNameCharacters = 'InvalidNameCharacters',
}

export interface BravoVkEmployee {
  id: number;
  lastName: string;
  firstName: string;
  middleName: string;
}

export interface BravoDivisionGroups {
  academic: number[];
  faculties: number[];
  departments: number[];
}

export interface BravoVkDictionary {
  divisionGroups?: BravoDivisionGroups;
  columns: string[];
  rows: (string | number | boolean | null)[][];
}

export interface BravoSubdivision {
  id: number;
  name: string;
  divisionId: number | null;
}

export interface BravoChange {
  campusId: number;
  divisionId?: number;
  document?: string;
  existingId?: number;
}

export interface BravoReview {
  person: BravoVkEmployee & {
    oldName: string;
    birthDate: string | null;
    sexName: string | null;
    degreeName: string | null;
    rankName: string | null;
  };
  campusId: number | null;
  account: number | null;
  conflict: boolean;
  candidates: { id: number; userAccountId: number | null; fullName: string; subdivName: string | null }[];
  jobs: {
    work: {
      divisionId: number;
      document: string;
      dutiesName: string;
      sectorName: string;
      category: string;
      endDate: string | null;
      contract: string;
    };
    subdivision: string | null;
    existing: { id: number; dutiesName: string | null; endDate: string | null } | null;
    action: 'current' | 'blocked' | 'add' | 'update';
  }[];
}

export interface BravoDirectoryRow {
  divisionId: number;
  abbreviation: string | null;
  dcSubdivisionId: number;
  divisionName: string | null;
}
