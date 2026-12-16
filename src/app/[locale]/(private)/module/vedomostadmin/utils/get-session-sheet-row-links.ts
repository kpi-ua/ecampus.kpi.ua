import { type SessionSheet } from '@/types/models/session-administration';

type LecturerFallbackKey = 'lecturerNotFound' | 'lecturerNotAssigned';

export const getSessionSheetRowLinks = (
  sheet: SessionSheet,
  course: number,
  employeeId: string | null,
  translate: (key: LecturerFallbackKey) => string,
) => {
  const sheetHref = {
    pathname: '/module/vedomostadmin/sheets/' + encodeURIComponent(sheet.id) + '/' + sheet.retake,
    query: { course, ...(employeeId && { employeeId }) },
  };
  const lecturerName = sheet.lecturer?.trim();
  const lecturerId = sheet.employeeId?.trim();
  const hasLecturerId = Boolean(lecturerId && parseInt(lecturerId) !== 0);
  const lecturerHref =
    employeeId === null && hasLecturerId
      ? { pathname: '/module/vedomostadmin', query: { course, employeeId: lecturerId } }
      : undefined;
  const lecturerCellHref = lecturerHref ?? (lecturerName ? undefined : sheetHref);
  const lecturerLabel = lecturerName || translate(hasLecturerId ? 'lecturerNotFound' : 'lecturerNotAssigned');

  return { sheetHref, lecturerCellHref, lecturerLabel };
};
