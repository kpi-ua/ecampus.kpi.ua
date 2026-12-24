'use client';

import { useTranslations } from 'next-intl';
import { useQueryStates } from 'nuqs';

import { FilterSelect } from '@/components/ui/filter-select';

import { DeanDepartmentFilter } from '../../../components/dean-department-filter';
import { studentSearchParams } from '../../../search-params';

interface Props {
  departments: { id: number; name: string }[];
  groups: { name: string; course: number; departmentId: number }[];
}

export function StudentDirectoryFilters({ departments, groups }: Props) {
  const t = useTranslations('private.dean');
  const [{ course, departmentId, group }, setFilters] = useQueryStates(studentSearchParams, {
    shallow: false,
  });
  const courses = [...new Set(groups.map((item) => item.course))].sort((a, b) => a - b);
  const groupNames = [
    ...new Set(
      groups
        .filter(
          (item) =>
            (course === null || item.course === course) &&
            (departmentId === null || item.departmentId === departmentId),
        )
        .map((item) => item.name),
    ),
  ];
  const handleCourseChange = (value: number | null) => {
    void setFilters({ course: value, group: null, page: null });
  };

  const handleGroupChange = (value: string | null) => {
    void setFilters({ group: value, page: null });
  };

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <DeanDepartmentFilter departments={departments} clearGroup />
      <FilterSelect
        label={t('course')}
        allLabel={t('allCourses')}
        value={course}
        options={courses.map((value) => ({ value, label: String(value) }))}
        onChange={handleCourseChange}
      />
      <FilterSelect
        label={t('group')}
        allLabel={t('allGroups')}
        value={group}
        options={groupNames.map((name) => ({ value: name, label: name }))}
        onChange={handleGroupChange}
      />
    </div>
  );
}
