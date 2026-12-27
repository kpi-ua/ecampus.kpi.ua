import { createLoader } from 'nuqs/server';

import { parseAsId } from '@/lib/search-params';

export const studyPlanSearchParams = {
  yearId: parseAsId,
  departmentId: parseAsId,
  educationLevelId: parseAsId,
  programId: parseAsId,
  studyFormId: parseAsId,
  planId: parseAsId,
  groupId: parseAsId,
};

export const loadStudyPlanSearchParams = createLoader(studyPlanSearchParams);
