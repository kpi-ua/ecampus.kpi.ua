import { getTranslations } from 'next-intl/server';

import { getDeputyDeanDepartments, getDeputyDeanEmployees } from '@/actions/deputy-dean.actions';
import { DeputyDeanDepartmentFilter } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-department-filter';
import { DeputyDeanMonitoringTabs } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-monitoring-tabs';
import { DeputyDeanTabs } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-tabs';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/deputy-dean/constants';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/deputy-dean/utils/report-path';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2 } from '@/components/typography';

import { DeputyDeanEmployeesTable } from './components/deputy-dean-employees-table';
const INTL_NAMESPACE = 'private.deputy-dean';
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
  const route = await params;
  const departmentId = Number(route.departmentId);
  const t = await getTranslations(INTL_NAMESPACE);
  const [items, options] = await Promise.all([getDeputyDeanEmployees(departmentId), getDeputyDeanDepartments()]);
  return (
    <SubLayout
      pageTitle={t('navigation.lecturers')}
      breadcrumbs={[[getDeputyDeanReportPath({ view: DeputyDeanView.Groups }), t('title')]]}
    >
      <div className="col-span-full flex w-full min-w-0 flex-col gap-4 pb-8">
        <Heading2>{t('title')}</Heading2>
        <DeputyDeanTabs section="monitoring">
          <DeputyDeanMonitoringTabs view={DeputyDeanView.Employees} />
          <DeputyDeanDepartmentFilter
            departments={options}
            departmentId={departmentId}
            view={DeputyDeanView.DepartmentEmployees}
          />
          <DeputyDeanEmployeesTable employees={items} departmentId={departmentId} />
        </DeputyDeanTabs>
      </div>
    </SubLayout>
  );
}
