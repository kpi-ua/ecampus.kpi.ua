import { parseAsInteger, parseAsString, parseAsStringLiteral } from 'nuqs';

import { THESIS_ASSIGNMENT_STATES, THESIS_TOPIC_STATES } from '@/types/models/thesis';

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

/** The page goes with the filters, so that changing one starts the list from its first page. */
export const worksSearchParams = { ...worksFilterParams, page: parseAsInteger };
