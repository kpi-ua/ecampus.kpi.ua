import { LECTURER_SESSION_PATH } from '../constants';

export const lecturerSheetPath = (sheetId: string, retake: number) =>
  `${LECTURER_SESSION_PATH}/sheets/${encodeURIComponent(sheetId)}/${retake}`;
