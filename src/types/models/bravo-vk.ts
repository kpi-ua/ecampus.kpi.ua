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
