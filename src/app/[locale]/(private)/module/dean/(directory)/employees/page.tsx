import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { type SearchParams } from 'nuqs/server';

import { getDeanEmployees, getDeanPersonnel } from '@/actions/dean.actions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { type LocaleProps } from '@/types/locale-props';

import { DeanDepartmentFilter } from '../../components/dean-department-filter';
import { loadDepartmentSearchParams } from '../../search-params';
import { getDeanDepartmentSelection } from '../../utils/dean-departments';
import { EmployeeDirectoryTable } from './components/employee-directory-table';
import { EmployeePersonnelTable } from './components/employee-personnel-table';

const INTL_NAMESPACE = 'private.dean';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return {
    title: t('employees'),
  };
}

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { departmentId } = await loadDepartmentSearchParams(searchParams);
  const selection = await getDeanDepartmentSelection(departmentId);
  if (!selection) {
    notFound();
  }

  const { departments, selected } = selection;

  const [employees, personnel, t] = await Promise.all([
    departments.length > 0 ? getDeanEmployees(selected?.id) : [],
    selected ? getDeanPersonnel(selected.id) : null,
    getTranslations(INTL_NAMESPACE),
  ]);

  return (
    <Tabs key={selected ? 'department' : 'all'} defaultValue="campus">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <DeanDepartmentFilter departments={departments} />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-sm font-medium text-neutral-700">{t('employeeSource')}</span>
          <TabsList size="small" aria-label={t('employeeSource')}>
            <TabsTrigger value="campus">{t('campusDirectory')}</TabsTrigger>
            <TabsTrigger value="personnel" disabled={!selected}>
              {t('personnelSource')}
            </TabsTrigger>
          </TabsList>
        </div>
      </div>
      <TabsContent value="campus" className="mt-6 min-w-0">
        <EmployeeDirectoryTable employees={employees} />
      </TabsContent>
      {selected && (
        <TabsContent value="personnel" className="mt-6 min-w-0">
          <EmployeePersonnelTable personnel={personnel} />
        </TabsContent>
      )}
    </Tabs>
  );
}
