'use client';

import { useTranslations } from 'next-intl';
import { useQueryStates } from 'nuqs';

import { FilterSelect } from '@/components/ui/filter-select';

import { sessionAdministrationSearchParams } from '../search-params';

const COURSES = [
  { label: 'courseOption', year: 1 },
  { label: 'courseOption', year: 2 },
  { label: 'courseOption', year: 3 },
  { label: 'courseOption', year: 4 },
  { label: 'mastersCourse', year: 1 },
  { label: 'mastersCourse', year: 2 },
  { label: 'phdCourse', year: 1 },
  { label: 'phdCourse', year: 2 },
] as const;

export function CourseFilter() {
  const t = useTranslations('private.session-administration');
  const [{ course }, setQuery] = useQueryStates(sessionAdministrationSearchParams, {
    shallow: false,
    history: 'push',
  });

  const handleCourseChange = (value: number | null) => {
    if (value !== null) {
      void setQuery({ course: value });
    }
  };

  return (
    <FilterSelect
      label={t('course')}
      className="flex-col items-stretch gap-2"
      value={course}
      options={COURSES.map(({ label, year }, index) => ({ value: index + 1, label: t(label, { course: year }) }))}
      onChange={handleCourseChange}
    />
  );
}
