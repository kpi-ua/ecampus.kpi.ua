import { parseAsString, parseAsStringLiteral } from 'nuqs';

import { THESIS_ASSIGNMENT_STATES, THESIS_TOPIC_STATES } from '@/types/models/thesis';

/** The page of each paginated table of the campaign, so that the tabs do not share one. */
export const PAGE_PARAMS = {
  works: 'worksPage',
  topics: 'topicsPage',
  admission: 'admissionPage',
  waiting: 'waitingPage',
} as const;

export const WORK_STATUSES = [...THESIS_ASSIGNMENT_STATES, 'NotInPlan'] as const;

export const WORK_ADMISSION = ['admitted', 'not-admitted'] as const;

/** The filters of the list of works; a missing one shows all. */
export const worksFilterParams = {
  group: parseAsString,
  supervisor: parseAsString,
  status: parseAsStringLiteral(WORK_STATUSES),
  topic: parseAsStringLiteral(THESIS_TOPIC_STATES),
  admission: parseAsStringLiteral(WORK_ADMISSION),
};
