'use client';

import { useTranslations } from 'next-intl';
import { useQueryStates } from 'nuqs';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { surveySearchParams } from '../search-params';

interface Props {
  departments: { id: number; name: string }[];
}

export function DeanDepartmentFilter({ departments }: Props) {
  const t = useTranslations('private.dean');
  const [{ departmentId }, setFilters] = useQueryStates(surveySearchParams, { shallow: false, history: 'replace' });

  const handleDepartmentChange = (value: string) => {
    void setFilters({ departmentId: value === 'all' ? null : Number(value), page: null });
  };

  return (
    <label className="flex w-full max-w-[440px] items-center gap-4 text-sm font-medium text-neutral-700">
      {t('department')}
      <Select value={departmentId?.toString() ?? 'all'} onValueChange={handleDepartmentChange}>
        <SelectTrigger variant="small" className="min-w-0 flex-1 bg-white" aria-label={t('department')}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t('allDepartments')}</SelectItem>
          {departments.map(({ id, name }) => (
            <SelectItem key={id} value={id.toString()}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
}
