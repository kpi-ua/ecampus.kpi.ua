'use client';

import { useTranslations } from 'next-intl';
import { useQueryStates } from 'nuqs';

import { FilterSelect } from '@/components/ui/filter-select';

import { sheetFilters, sheetStatuses, sheetTypes } from './sheet-filter-options';

export function SheetFilters({ courses }: { courses: number[] }) {
  const t = useTranslations('private.dsr-reporting');
  const [{ course, status, sheetType }, setFilters] = useQueryStates(sheetFilters, { shallow: false });

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <FilterSelect
        label={t('course')}
        allLabel={t('allCourses')}
        value={course !== null && courses.includes(course) ? course : null}
        options={courses.map((value) => ({ value, label: String(value) }))}
        onChange={(value) => void setFilters({ course: value })}
      />
      <FilterSelect
        label={t('status')}
        allLabel={t('allSheetStatuses')}
        value={status}
        options={sheetStatuses.map((value) => ({ value, label: t(value) }))}
        onChange={(value) => void setFilters({ status: value })}
      />
      <FilterSelect
        label={t('sheetType')}
        allLabel={t('allSheetTypes')}
        value={sheetType}
        options={sheetTypes.map((value) => ({ value, label: t(value) }))}
        onChange={(value) => void setFilters({ sheetType: value })}
      />
    </div>
  );
}
