import { getTranslations } from 'next-intl/server';

import { getDeputyDeanDepartments, getDeputyDeanEmployees } from '@/actions/dean-deputy.actions';
import { DeputyDeanDepartmentFilter } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-department-filter';
import { DeputyDeanMonitoringTabs } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-monitoring-tabs';
import { DeputyDeanPageLayout } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-page-layout';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/dean-deputy/utils/report-path';
import { redirect } from '@/i18n/routing';

import { DeputyDeanEmployeesTable } from './components/dean-deputy-employees-table';

const INTL_NAMESPACE = 'private.dean-deputy';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ departmentId?: string | string[] }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('navigation.lecturers') };
}

export default async function EmployeesPage({ params, searchParams }: Props) {
  const [{ locale }, { departmentId: requestedDepartmentId }, departments, t] = await Promise.all([
    params,
    searchParams,
    getDeputyDeanDepartments(),
    getTranslations(INTL_NAMESPACE),
  ]);
  const selectedDepartment = departments.find(({ id }) => String(id) === requestedDepartmentId);

  if (!selectedDepartment) {
    const defaultDepartment = departments[0];
    return redirect({
      locale,
      href: getDeputyDeanReportPath(
        defaultDepartment
          ? { view: DeputyDeanView.Employees, departmentId: defaultDepartment.id }
          : { view: DeputyDeanView.MonitoringGroups },
      ),
    });
  }

  const departmentId = selectedDepartment.id;
  const employees = await getDeputyDeanEmployees(departmentId);

  return (
    <DeputyDeanPageLayout pageTitle={t('navigation.lecturers')}>
      <DeputyDeanMonitoringTabs view={DeputyDeanView.Employees} />
      <DeputyDeanDepartmentFilter departments={departments} departmentId={departmentId} />
      <DeputyDeanEmployeesTable employees={employees} departmentId={departmentId} />
    </DeputyDeanPageLayout>
  );
}
