import { createLoader, parseAsStringLiteral } from 'nuqs/server';

import { parseAsId } from '@/app/[locale]/(private)/module/dean/search-params';

export const examResultSortColumns = [
  'part',
  'eventDate',
  'discipline',
  'controlForm',
  'examiner',
  'mark',
  'nationalScale',
  'status',
  'opensAt',
  'closesAt',
] as const;

export type ExamResultSortColumn = (typeof examResultSortColumns)[number];

export const studentResultsSearchParams = {
  page: parseAsId.withDefault(1),
  sort: parseAsStringLiteral(examResultSortColumns),
  direction: parseAsStringLiteral(['asc', 'desc']).withDefault('desc'),
};

export const loadStudentResultsSearchParams = createLoader(studentResultsSearchParams);
