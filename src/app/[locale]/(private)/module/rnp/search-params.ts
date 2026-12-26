import { createLoader, parseAsStringLiteral } from 'nuqs/server';

import { parseAsId } from '@/lib/search-params';

export const studyPlanViews = ['hours', 'controls', 'semesters'] as const;

export const studyPlanSearchParams = {
  yearId: parseAsId,
  departmentId: parseAsId,
  educationLevelId: parseAsId,
  programId: parseAsId,
  studyFormId: parseAsId,
  planId: parseAsId,
  groupId: parseAsId,
  view: parseAsStringLiteral(studyPlanViews).withDefault('hours'),
};

export const loadStudyPlanSearchParams = createLoader(studyPlanSearchParams);
