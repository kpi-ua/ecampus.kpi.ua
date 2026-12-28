import { notFound } from 'next/navigation';
import { dash } from 'radash';

import { parseAsId } from '@/lib/search-params';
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

export const getDictionaryPath = (dictionary: BravoVkDictionaryKey, divisionId?: number) =>
  `${BRAVO_VK_PATH}/dictionaries/${dictionary}${divisionId ? `/${divisionId}` : ''}`;

export const getCheckPath = (check: BravoVkCheck) => `${BRAVO_VK_PATH}/checks/${dash(check)}`;

export const getBravoVkPagePath = (path: string, page: number) => (page === 1 ? path : `${path}/page/${page}`);

export const parseBravoVkRoute = (segments: string[] = []) => {
  const hasPage = segments.at(-2) === 'page';
  const page = hasPage ? parseAsId.parse(segments.at(-1) ?? '') : 1;
  const [section = 'dictionaries', key, detail, ...extra] = hasPage ? segments.slice(0, -2) : segments;

  if (page === null || extra.length) {
    notFound();
  }

  if (section === 'employees') {
    if (!key || key === 'alphabet' || key === 'divisions') {
      const divisionId = detail && key === 'divisions' ? parseAsId.parse(detail) : null;
      if (!detail || divisionId) {
        return { section, page, mode: key ?? 'search', divisionId, employeeId: null } as const;
      }
    }
    const employeeId = key && parseAsId.parse(key);
    if (employeeId && !detail && page === 1) {
      return { section, page, mode: 'detail', employeeId, divisionId: null } as const;
    }
  }

  if (section === 'dictionaries') {
    const dictionary = key ? bravoVkDictionaries.find((value) => value === key) : bravoVkDictionaries[0];
    const divisionId = detail && dictionary === 'divisions' ? parseAsId.parse(detail) : undefined;
    if (dictionary && (!detail || divisionId)) {
      return { section, dictionary, divisionId: divisionId ?? undefined, page } as const;
    }
  }

  if (section === 'checks' && !detail) {
    const check = key ? bravoVkChecks.find((value) => dash(value) === key) : bravoVkChecks[0];
    if (check) {
      return { section, check, page } as const;
    }
  }

  return notFound();
};
