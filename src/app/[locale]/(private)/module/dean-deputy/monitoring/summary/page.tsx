import { getTranslations } from 'next-intl/server';

import { getDeputyDeanDepartments, getDeputyDeanDepartmentSummary } from '@/actions/dean-deputy.actions';
import { DeputyDeanMonitoringTabs } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-monitoring-tabs';
import { DeputyDeanPageLayout } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-page-layout';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';

import { DeputyDeanSummary } from './components/dean-deputy-summary';

const INTL_NAMESPACE = 'private.dean-deputy';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('summaryTitle') };
}

export default async function MonitoringSummaryPage() {
  const [departments, report, t] = await Promise.all([
    getDeputyDeanDepartments(),
    getDeputyDeanDepartmentSummary(),
    getTranslations(INTL_NAMESPACE),
  ]);

  return (
    <DeputyDeanPageLayout pageTitle={t('views.summary')}>
      <DeputyDeanMonitoringTabs view={DeputyDeanView.Summary} />
      <DeputyDeanSummary departments={departments} indicators={report.departments} />
    </DeputyDeanPageLayout>
  );
}
