'use client';

import { useTranslations } from 'next-intl';
import { useQueryStates } from 'nuqs';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { studentSearchParams } from '../../../search-params';

interface Props {
  departments: { id: number; name: string }[];
  groups: { name: string; course: number; departmentId: number }[];
}

export function StudentDirectoryFilters({ departments, groups }: Props) {
  const t = useTranslations('private.dean');
  const [{ course, departmentId, group }, setFilters] = useQueryStates(studentSearchParams, {
    shallow: false,
    history: 'replace',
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
  const handleDepartmentChange = (value: string | null) =>
    setFilters({ departmentId: value === null ? null : Number(value), group: null, page: null });
  const handleCourseChange = (value: string | null) =>
    setFilters({ course: value === null ? null : Number(value), group: null, page: null });
  const handleGroupChange = (value: string | null) => setFilters({ group: value, page: null });

  const fields = [
    {
      key: 'department',
      value: departmentId?.toString(),
      options: departments.map((item) => ({ value: item.id.toString(), label: item.name })),
      onChange: handleDepartmentChange,
    },
    {
      key: 'course',
      value: course?.toString(),
      options: courses.map(String).map((value) => ({ value, label: value })),
      onChange: handleCourseChange,
    },
    {
      key: 'group',
      value: group,
      options: groupNames.map((name) => ({ value: name, label: name })),
      onChange: handleGroupChange,
    },
  ] as const;

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      {fields.map(({ key, value, options, onChange }) => {
        const handleValueChange = (next: string) => {
          void onChange(next === '__all' ? null : next);
        };

        return (
          <label key={key} className="flex min-w-0 items-center gap-4 text-sm font-medium text-neutral-700">
            {t(key)}
            <Select value={value ?? '__all'} onValueChange={handleValueChange}>
              <SelectTrigger
                variant="small"
                className={key === 'department' ? 'w-full min-w-0 bg-white sm:w-[355px]' : 'min-w-28 bg-white'}
                aria-label={t(key)}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all">
                  {t({ department: 'allDepartments', course: 'allCourses', group: 'allGroups' }[key])}
                </SelectItem>
                {options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
        );
      })}
    </div>
  );
}
