import { getTranslations } from 'next-intl/server';

import { getDeputyDeanSheets } from '@/actions/dean-deputy.actions';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-report-header';
import { DeputyDeanSheetsTable } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-sheets-table';
import { DeputyDeanTabs } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-tabs';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/dean-deputy/utils/report-path';

const INTL_NAMESPACE = 'private.dean-deputy';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ locale: string; departmentId: string; employeeId: string; groupId: string; disciplineId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('navigation.lecturerSheets') };
}

export default async function MonitoringPage({ params }: Props) {
  const route = await params;
  const departmentId = Number(route.departmentId);
  const employeeId = Number(route.employeeId);
  const groupId = Number(route.groupId);
  const disciplineId = Number(route.disciplineId);
  const t = await getTranslations(INTL_NAMESPACE);
  const items = await getDeputyDeanSheets(groupId, disciplineId, employeeId);
  return (
    <DeputyDeanTabs
      pageTitle={t('navigation.lecturerSheets')}
      breadcrumb={[
        getDeputyDeanReportPath({ view: DeputyDeanView.EmployeeLoad, departmentId, employeeId }),
        t('views.employee-load'),
      ]}
    >
      <DeputyDeanReportHeader
        parent={{ view: DeputyDeanView.EmployeeLoad, departmentId, employeeId }}
        title={[t('navigation.lecturerSheets'), items[0]?.discipline.name, items[0]?.group.name]
          .filter(Boolean)
          .join(' · ')}
      />
      <DeputyDeanSheetsTable sheets={items} departmentId={departmentId} employeeId={employeeId} />
    </DeputyDeanTabs>
  );
}
