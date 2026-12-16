import { type SessionSheet } from '@/types/models/session-administration';

import {
  buildSessionAdministrationHref,
  lecturerHref as buildLecturerHref,
  type SessionAdministrationQuery,
  sheetPath,
} from '../search-params';

type LecturerFallbackKey = 'lecturerNotFound' | 'lecturerNotAssigned';

export const getSessionSheetRowLinks = (
  sheet: SessionSheet,
  query: SessionAdministrationQuery,
  translate: (key: LecturerFallbackKey) => string,
) => {
  const sheetHref = buildSessionAdministrationHref(sheetPath(sheet.id, sheet.retake), query);
  const lecturerName = sheet.lecturer?.trim();
  const lecturerId = sheet.employeeId?.trim();
  const hasLecturerId = Boolean(lecturerId && parseInt(lecturerId) !== 0);
  const lecturerHref = !query.employeeId && hasLecturerId ? buildLecturerHref(query, lecturerId!) : undefined;
  const lecturerCellHref = lecturerHref ?? (lecturerName ? undefined : sheetHref);
  const lecturerLabel = lecturerName || translate(hasLecturerId ? 'lecturerNotFound' : 'lecturerNotAssigned');

  return { sheetHref, lecturerCellHref, lecturerLabel };
};
