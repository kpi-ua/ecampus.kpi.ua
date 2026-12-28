import { THESIS_LECTURER_PATH } from '../constants';

export const getThesisCardPath = (campaignId: number, studentId: number) =>
  `${THESIS_LECTURER_PATH}/${campaignId}/students/${studentId}`;
