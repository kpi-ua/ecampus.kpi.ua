'use client';

import { useTranslations } from 'next-intl';
import { useQueryState } from 'nuqs';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { employeeSearchParams } from '../../../search-params';

export function EmployeeSourceFilter({ hasSelectedDepartment }: { hasSelectedDepartment: boolean }) {
  const t = useTranslations('private.dean');
  const [view, setView] = useQueryState(
    'view',
    employeeSearchParams.view.withOptions({ shallow: false, history: 'replace' }),
  );
  const handleSourceChange = (value: string) => {
    void setView(value === 'personnel' ? 'personnel' : null);
  };

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="text-sm font-medium text-neutral-700">{t('employeeSource')}</span>
      <Tabs value={hasSelectedDepartment ? view : 'campus'} onValueChange={handleSourceChange}>
        <TabsList size="small" aria-label={t('employeeSource')}>
          <TabsTrigger value="campus">{t('campusDirectory')}</TabsTrigger>
          <TabsTrigger value="personnel" disabled={!hasSelectedDepartment}>
            {t('personnelSource')}
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
