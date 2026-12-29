import { dash } from 'radash';

import { BravoVkCheck } from '@/types/models/bravo-vk';

export const BRAVO_VK_PATH = '/module/bravook';
export const UKRAINIAN_ALPHABET = 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ';
// Matches BravoVkService.AllowedNameCharacters in the Campus API.
export const allowedNameCharacters = new Set(
  UKRAINIAN_ALPHABET + UKRAINIAN_ALPHABET.toLowerCase() + '-’ ,№.0123456789()«»',
);

export const bravoVkChecks = Object.values(BravoVkCheck).map((check) => ({ check, path: dash(check) }));
export const bravoVkSections = ['dictionaries', 'personnel', 'checks'] as const;
export const personnelViews = ['search', 'alphabet', 'divisions'] as const;
export const letters = ['all', ...UKRAINIAN_ALPHABET];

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

export const sectionPaths = {
  dictionaries: `${BRAVO_VK_PATH}/dictionaries/division-types`,
  personnel: `${BRAVO_VK_PATH}/personnel/search`,
  checks: `${BRAVO_VK_PATH}/checks/${dash(BravoVkCheck.MissingSex)}`,
};

export const getEmployeePath = (id: number) => `${sectionPaths.personnel}/${id}`;
export const getDivisionPath = (id: number) => `${BRAVO_VK_PATH}/dictionaries/divisions/${id}`;
export const getDivisionStaffPath = (id: number) => `${BRAVO_VK_PATH}/personnel/divisions/${id}`;

const faculties = [150357, 152689];
const departments = [150358];
export const academicDivisionTypes = [150356, ...faculties, ...departments];

export const divisionFilterGroups = {
  status: [
    { label: 'active', keys: ['active'] },
    { label: 'closed', keys: ['closed'] },
  ],
  type: [
    { label: 'all', keys: [...academicDivisionTypes, 'other'] },
    { label: 'academic', keys: academicDivisionTypes },
    { label: 'faculties', keys: faculties },
    { label: 'departments', keys: departments },
  ],
} as const;
