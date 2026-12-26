'use server';

import { campusFetch } from '@/lib/client';
import { type StudyPlanCatalog, type StudyPlanDetails } from '@/types/models/study-plan';

export const getStudyPlanCatalog = async (): Promise<StudyPlanCatalog> => {
  const response = await campusFetch<StudyPlanCatalog>('rnp');

  if (!response.ok) {
    throw new Error('Failed to load study plans');
  }

  return response.json();
};

export const getStudyPlanDetails = async (planId: number, groupId: number | null): Promise<StudyPlanDetails | null> => {
  const query = groupId === null ? '' : '?' + new URLSearchParams({ groupId: String(groupId) });
  const response = await campusFetch<StudyPlanDetails>(`rnp/${planId}${query}`);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Failed to load study plan');
  }

  return response.json();
};
