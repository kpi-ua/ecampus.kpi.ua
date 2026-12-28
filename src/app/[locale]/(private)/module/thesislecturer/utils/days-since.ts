import dayjs from 'dayjs';

/** Whole days from the date until now, for «очікує N днів». */
export const daysSince = (date: string) => dayjs().diff(dayjs(date), 'day');
