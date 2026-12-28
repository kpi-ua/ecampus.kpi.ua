import dayjs from 'dayjs';

/** `2026` → `2026/2027`. */
export const formatAcademicYear = (studyYear: number) => `${studyYear}/${studyYear + 1}`;

/** The current academic year and the next one; the academic year starts on 1 September. */
export const getAcademicYearOptions = (): number[] => {
  const today = dayjs();
  const current = today.month() >= 8 ? today.year() : today.year() - 1;
  return [current, current + 1];
};
