import { getTranslations } from 'next-intl/server';

import { getDeputyDeanDepartments, getDeputyDeanMonitoringGroups } from '@/actions/dean-deputy.actions';
import { DeputyDeanPageLayout } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-page-layout';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-report-header';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';
import { Paragraph } from '@/components/typography';

import { DeputyDeanMonitoringGroupsTable } from './components/dean-deputy-monitoring-groups-table';

const INTL_NAMESPACE = 'private.dean-deputy';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ locale: string; departmentId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('navigation.groups') };
}

export default async function DepartmentGroupsPage({ params }: Props) {
  const departmentId = Number((await params).departmentId);
  const t = await getTranslations(INTL_NAMESPACE);
  const [monitoringGroups, departments] = await Promise.all([
    getDeputyDeanMonitoringGroups(departmentId),
    getDeputyDeanDepartments(),
  ]);
  const department = departments.find((item) => item.id === departmentId);

  return (
    <DeputyDeanPageLayout pageTitle={t('navigation.groups')}>
      <DeputyDeanReportHeader
        parent={{ view: DeputyDeanView.MonitoringGroups }}
        title={[t('navigation.groups'), department?.name].filter(Boolean).join(' · ')}
      />
      {monitoringGroups ? (
        <DeputyDeanMonitoringGroupsTable groups={monitoringGroups} departmentId={departmentId} />
      ) : (
        <Paragraph className="my-0 py-12 text-center text-muted-foreground">{t('restricted')}</Paragraph>
      )}
    </DeputyDeanPageLayout>
  );
}
