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

export const bravoVkDictionaries = [
  'division-types',
  'positions',
  'scientific-degrees',
  'branches-of-science',
  'scientific-ranks',
  'sexes',
  'work-forms',
  'nationalities',
  'work-modes',
  'divisions',
] as const;

export type BravoVkDictionaryKey = (typeof bravoVkDictionaries)[number];

export interface BravoVkDictionary {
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
