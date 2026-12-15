import { getTranslations } from 'next-intl/server';

import { getDeputyDeanDepartments, getDeputyDeanMonitoringGroups } from '@/actions/deputy-dean.actions';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-report-header';
import { DeputyDeanTabs } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-tabs';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/deputy-dean/constants';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/deputy-dean/utils/report-path';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2, Paragraph } from '@/components/typography';

import { DeputyDeanMonitoringGroupsTable } from './components/deputy-dean-monitoring-groups-table';
const INTL_NAMESPACE = 'private.deputy-dean';
export const dynamic = 'force-dynamic';
interface Props {
  params: Promise<{ locale: string; departmentId: string }>;
}
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('navigation.groups') };
}
export default async function MonitoringPage({ params }: Props) {
  const route = await params;
  const departmentId = Number(route.departmentId);
  const t = await getTranslations(INTL_NAMESPACE);
  const [items, departments] = await Promise.all([
    getDeputyDeanMonitoringGroups(departmentId),
    getDeputyDeanDepartments(),
  ]);
  const department = departments.find((item) => item.id === departmentId);
  return (
    <SubLayout
      pageTitle={t('navigation.groups')}
      breadcrumbs={[[getDeputyDeanReportPath({ view: DeputyDeanView.Groups }), t('title')]]}
    >
      <div className="col-span-full flex w-full min-w-0 flex-col gap-4 pb-8">
        <Heading2>{t('title')}</Heading2>
        <DeputyDeanTabs section="monitoring">
          <DeputyDeanReportHeader
            parent={{ view: DeputyDeanView.MonitoringGroups }}
            title={[t('navigation.groups'), department?.name].filter(Boolean).join(' · ')}
          />
          {items ? (
            <DeputyDeanMonitoringGroupsTable groups={items} departmentId={departmentId} />
          ) : (
            <Paragraph className="my-0 py-12 text-center text-muted-foreground">{t('restricted')}</Paragraph>
          )}
        </DeputyDeanTabs>
      </div>
    </SubLayout>
  );
}
