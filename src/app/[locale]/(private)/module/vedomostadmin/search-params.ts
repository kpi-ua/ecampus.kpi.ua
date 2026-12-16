import {
  createLoader,
  createParser,
  createSerializer,
  type inferParserType,
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  parseAsStringLiteral,
} from 'nuqs/server';
import { z } from 'zod';

import { SessionSheetStatus } from '@/types/models/session-administration';

const singleDigit = z.string().regex(/^\d$/).transform(Number);

const parseAsCourse = (minimum: number) => {
  const schema = singleDigit.pipe(z.number().min(minimum).max(8));

  return createParser({
    parse(value) {
      const result = schema.safeParse(value);
      return result.success ? result.data : null;
    },
    serialize: String,
  }).withDefault(1);
};

export const SORTABLE_COLUMNS = ['course', 'group', 'opensAt', 'examAt', 'closesAt', 'discipline', 'lecturer'] as const;
export type SortableColumn = (typeof SORTABLE_COLUMNS)[number];

/**
 * Filters of the sheet list. They live in the URL and every link of the module carries them, so that a lecturer
 * view, a sheet or a student opened from the list leads back to the same list. The lecturer view pages on its own
 * key, so that returning from it keeps the list's page.
 */
export const sheetListFilters = {
  status: parseAsArrayOf(parseAsStringEnum(Object.values(SessionSheetStatus))).withDefault([]),
  retake: parseAsArrayOf(parseAsInteger).withDefault([]),
  form: parseAsString.withDefault(''),
  group: parseAsString.withDefault(''),
  lecturer: parseAsString.withDefault(''),
  sort: parseAsStringLiteral(SORTABLE_COLUMNS),
  dir: parseAsStringLiteral(['asc', 'desc'] as const),
  page: parseAsInteger.withDefault(1),
  lecturerPage: parseAsInteger.withDefault(1),
};

export const sessionAdministrationSearchParams = {
  course: parseAsCourse(1),
  employeeId: parseAsString,
  ...sheetListFilters,
};
export const loadSessionAdministrationSearchParams = createLoader(sessionAdministrationSearchParams);

const sheetSearchParams = { ...sessionAdministrationSearchParams, course: parseAsCourse(0) };
export const loadSheetSearchParams = createLoader(sheetSearchParams);

type SheetSearchParams = inferParserType<typeof sheetSearchParams>;
export type SessionAdministrationQuery = { [K in keyof SheetSearchParams]?: SheetSearchParams[K] | null };

const serialize = createSerializer(sheetSearchParams);

export const VEDOMOSTADMIN_PATH = '/module/vedomostadmin';

/** The module's URL with `query`; values equal to their default are left out. */
export const buildSessionAdministrationHref = (pathname: string, query: SessionAdministrationQuery) =>
  serialize(pathname, query);

export const listHref = (query: SessionAdministrationQuery) =>
  buildSessionAdministrationHref(VEDOMOSTADMIN_PATH, { ...query, employeeId: null, lecturerPage: null });

export const lecturerHref = (query: SessionAdministrationQuery, employeeId: string) =>
  buildSessionAdministrationHref(VEDOMOSTADMIN_PATH, { ...query, employeeId, lecturerPage: null });

export const sheetPath = (sheetId: string, retake: number | string) =>
  `${VEDOMOSTADMIN_PATH}/sheets/${encodeURIComponent(sheetId)}/${retake}`;
