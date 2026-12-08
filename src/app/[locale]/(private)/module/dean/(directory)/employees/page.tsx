import { getTranslations } from 'next-intl/server';
import { type SearchParams } from 'nuqs/server';

import { type LocaleProps } from '@/types/locale-props';

import { DeanDepartmentFilter } from '../../components/dean-department-filter';
import { loadEmployeeSearchParams } from '../../search-params';
import { getDeanDepartmentSelection } from '../../utils/dean-departments';
import { EmployeeDirectoryTab } from './components/employee-directory-tab';
import { EmployeeSourceFilter } from './components/employee-source-filter';

const INTL_NAMESPACE = 'private.dean';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return {
    title: t('employees'),
  };
}

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { departmentId, view } = await loadEmployeeSearchParams(searchParams);
  const { departments, selected } = await getDeanDepartmentSelection(departmentId);

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <DeanDepartmentFilter departments={departments} />
        <EmployeeSourceFilter hasSelectedDepartment={!!selected} />
      </div>
      <EmployeeDirectoryTab selected={selected} hasDepartments={departments.length > 0} view={view} />
    </>
  );
}
