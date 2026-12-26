'use server';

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
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries({
    yearId,
    departmentId,
    educationLevelId,
    programId,
    studyFormId,
    planId,
  })) {
    if (value !== null) {
      query.set(key, String(value));
    }
  }
  const response = await campusFetch<StudyPlanFilterOptions>(`rnp/filters?${query}`);

  if (!response.ok) {
    throw new Error('Failed to load study plan filters');
  }

  return response.json();
};

export const getStudyPlanOverview = async (
  planId: number,
  groupId: number | null,
): Promise<StudyPlanOverview | null> => {
  const query = groupId === null ? '' : '?' + new URLSearchParams({ groupId: String(groupId) });
  const response = await campusFetch<StudyPlanOverview>(`rnp/${planId}${query}`);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Failed to load study plan');
  }

  return response.json();
};
