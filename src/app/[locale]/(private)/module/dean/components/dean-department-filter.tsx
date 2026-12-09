'use client';

import { useTranslations } from 'next-intl';
import { useQueryStates } from 'nuqs';

import { FilterSelect } from '@/components/ui/filter-select';

import { studentSearchParams, surveySearchParams } from '../search-params';

const departmentFilterParams = { ...surveySearchParams, group: studentSearchParams.group };

interface Props {
  departments: { id: number; name: string }[];
  clearGroup?: boolean;
}

export function DeanDepartmentFilter({ departments, clearGroup = false }: Props) {
  const t = useTranslations('private.dean');
  const [{ departmentId }, setFilters] = useQueryStates(departmentFilterParams, { shallow: false });

  const handleDepartmentChange = (value: number | null) => {
    void setFilters({
      departmentId: value,
      page: null,
      ...(clearGroup && { group: null }),
    });
  };

  return (
    <FilterSelect
      label={t('department')}
      allLabel={t('allDepartments')}
      value={departmentId}
      options={departments.map(({ id, name }) => ({ value: id, label: name }))}
      onChange={handleDepartmentChange}
      className="w-full max-w-[440px] gap-4"
    />
  );
}
