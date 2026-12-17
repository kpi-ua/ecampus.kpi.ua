import { getTranslations } from 'next-intl/server';

import { getDeputyDeanSheets } from '@/actions/deputy-dean.actions';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-report-header';
import { DeputyDeanSheetsTable } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-sheets-table';
import { DeputyDeanTabs } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-tabs';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/deputy-dean/constants';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/deputy-dean/utils/report-path';

const INTL_NAMESPACE = 'private.deputy-dean';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ locale: string; departmentId: string; groupId: string; disciplineId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('views.sheets') };
}

export default async function MonitoringPage({ params }: Props) {
  const route = await params;
  const departmentId = Number(route.departmentId);
  const groupId = Number(route.groupId);
  const disciplineId = Number(route.disciplineId);
  const t = await getTranslations(INTL_NAMESPACE);
  const items = await getDeputyDeanSheets(groupId, disciplineId);
  return (
    <DeputyDeanTabs
      pageTitle={t('views.sheets')}
      breadcrumb={[
        getDeputyDeanReportPath({ view: DeputyDeanView.GroupLoad, departmentId, groupId }),
        t('navigation.group'),
      ]}
    >
      <DeputyDeanReportHeader
        parent={{ view: DeputyDeanView.GroupLoad, departmentId, groupId }}
        title={[t('views.sheets'), items[0]?.discipline.name, items[0]?.group.name].filter(Boolean).join(' · ')}
      />
      <DeputyDeanSheetsTable sheets={items} departmentId={departmentId} />
    </DeputyDeanTabs>
  );
}
