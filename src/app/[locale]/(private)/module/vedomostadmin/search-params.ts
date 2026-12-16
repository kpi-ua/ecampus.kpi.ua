import {
  createLoader,
  createParser,
  createSerializer,
  type inferParserType,
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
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

/**
 * Filters of the sheet list. They live in the URL and every link of the module carries them, so that a lecturer
 * view, a sheet or a student opened from the list leads back to the same list.
 */
export const sessionAdministrationSearchParams = {
  course: parseAsCourse(1),
  employeeId: parseAsString,
  status: parseAsArrayOf(parseAsStringEnum(Object.values(SessionSheetStatus))).withDefault([]),
  retake: parseAsArrayOf(parseAsInteger).withDefault([]),
  form: parseAsString.withDefault(''),
  group: parseAsString.withDefault(''),
  lecturer: parseAsString.withDefault(''),
};
export const loadSessionAdministrationSearchParams = createLoader(sessionAdministrationSearchParams);

const sheetSearchParams = { ...sessionAdministrationSearchParams, course: parseAsCourse(0) };
export const loadSheetSearchParams = createLoader(sheetSearchParams);

type SheetSearchParams = inferParserType<typeof sheetSearchParams>;
export type SessionAdministrationQuery = { [K in keyof SheetSearchParams]?: SheetSearchParams[K] | null };

/** `pathname` with the module's query; values equal to their default are left out. */
export const withQuery = createSerializer(sheetSearchParams);

const MODULE_PATH = '/module/vedomostadmin';

export const listHref = (query: SessionAdministrationQuery) => withQuery(MODULE_PATH, { ...query, employeeId: null });

export const lecturerHref = (query: SessionAdministrationQuery, employeeId: string) =>
  withQuery(MODULE_PATH, { ...query, employeeId });

export const sheetPath = (sheetId: string, retake: number | string) =>
  `${MODULE_PATH}/sheets/${encodeURIComponent(sheetId)}/${retake}`;
