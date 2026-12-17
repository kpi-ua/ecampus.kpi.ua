import { getTranslations } from 'next-intl/server';

import { getDeputyDeanEmployeeDisciplines, getDeputyDeanEmployeeActivity } from '@/actions/dean-deputy.actions';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-report-header';
import { DeputyDeanTabs } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-tabs';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/dean-deputy/utils/report-path';
import { Heading3 } from '@/components/typography';

import { DeputyDeanEmployeeActivityTable } from './components/dean-deputy-employee-activity-table';
import { DeputyDeanEmployeeDisciplinesTable } from './components/dean-deputy-employee-disciplines-table';

const INTL_NAMESPACE = 'private.dean-deputy';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ locale: string; departmentId: string; employeeId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('views.employee-load') };
}

export default async function MonitoringPage({ params }: Props) {
  const route = await params;
  const departmentId = Number(route.departmentId);
  const employeeId = Number(route.employeeId);
  const t = await getTranslations(INTL_NAMESPACE);
  const [items, activity] = await Promise.all([
    getDeputyDeanEmployeeDisciplines(employeeId),
    getDeputyDeanEmployeeActivity(employeeId),
  ]);
  return (
    <DeputyDeanTabs
      pageTitle={t('views.employee-load')}
      breadcrumb={[
        getDeputyDeanReportPath({ view: DeputyDeanView.DepartmentEmployees, departmentId }),
        t('navigation.lecturers'),
      ]}
    >
      <DeputyDeanReportHeader
        parent={{ view: DeputyDeanView.DepartmentEmployees, departmentId }}
        title={[t('views.employee-load'), items[0]?.employee.name].filter(Boolean).join(': ')}
      />
      <DeputyDeanEmployeeDisciplinesTable disciplines={items} departmentId={departmentId} />
      <hr />
      <Heading3>{t('views.activity')}</Heading3>
      <DeputyDeanEmployeeActivityTable activity={activity} />
    </DeputyDeanTabs>
  );
}
