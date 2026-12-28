'use server';

import { constants } from 'node:http2';
import qs from 'query-string';

import { campusFetch } from '@/lib/client';
import {
  type StudyPlanFilterOptions,
  type StudyPlanFilterSelection,
  type StudyPlanOverview,
} from '@/types/models/study-plan';

export const getStudyPlanFilters = async ({
  yearId,
  departmentId,
  educationLevelId,
  programId,
  studyFormId,
  planId,
}: StudyPlanFilterSelection): Promise<StudyPlanFilterOptions> => {
  const url = qs.stringifyUrl(
    { url: 'rnp/filters', query: { yearId, departmentId, educationLevelId, programId, studyFormId, planId } },
    { skipNull: true },
  );
  const response = await campusFetch<StudyPlanFilterOptions>(url);

  if (!response.ok) {
    throw new Error('Failed to load study plan filters');
  }

  return response.json();
};

export const getStudyPlanOverview = async (
  planId: number,
  groupName: string | null,
): Promise<StudyPlanOverview | null> => {
  const url = qs.stringifyUrl({ url: `rnp/${planId}`, query: { groupName } }, { skipNull: true });
  const response = await campusFetch<StudyPlanOverview>(url);

  if (response.status === constants.HTTP_STATUS_NOT_FOUND) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Failed to load study plan');
  }

  return response.json();
};
