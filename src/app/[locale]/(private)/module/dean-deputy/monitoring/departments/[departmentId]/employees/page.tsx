import { getTranslations } from 'next-intl/server';

import { getDeputyDeanDepartments, getDeputyDeanEmployees } from '@/actions/dean-deputy.actions';
import { DeputyDeanDepartmentFilter } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-department-filter';
import { DeputyDeanMonitoringTabs } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-monitoring-tabs';
import { DeputyDeanTabs } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-tabs';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';

import { DeputyDeanEmployeesTable } from './components/dean-deputy-employees-table';

const INTL_NAMESPACE = 'private.dean-deputy';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ locale: string; departmentId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('navigation.lecturers') };
}

export default async function MonitoringPage({ params }: Props) {
  const departmentId = Number((await params).departmentId);
  const t = await getTranslations(INTL_NAMESPACE);
  const [items, options] = await Promise.all([getDeputyDeanEmployees(departmentId), getDeputyDeanDepartments()]);
  return (
    <DeputyDeanTabs pageTitle={t('navigation.lecturers')}>
      <DeputyDeanMonitoringTabs view={DeputyDeanView.Employees} />
      <DeputyDeanDepartmentFilter
        departments={options}
        departmentId={departmentId}
        view={DeputyDeanView.DepartmentEmployees}
      />
      <DeputyDeanEmployeesTable employees={items} departmentId={departmentId} />
    </DeputyDeanTabs>
  );
}
