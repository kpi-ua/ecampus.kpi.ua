import { BravoVkCheck } from '@/types/models/bravo-vk';

export const BRAVO_VK_PATH = '/module/bravook';
export const bravoVkChecks = Object.values(BravoVkCheck);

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
