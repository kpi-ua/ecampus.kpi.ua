import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getDeputyDeanSheets } from '@/actions/dean-deputy.actions';
import { DeputyDeanPageLayout } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-page-layout';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-report-header';
import { DeputyDeanSheetsTable } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-sheets-table';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/dean-deputy/utils/report-path';
import { parseAsId } from '@/lib/search-params';

const INTL_NAMESPACE = 'private.dean-deputy';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ locale: string; departmentId: string; groupId: string; disciplineId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('views.sheets') };
}

export default async function DisciplineSheetsPage({ params }: Props) {
  const route = await params;
  const departmentId = parseAsId.parse(route.departmentId);
  const groupId = parseAsId.parse(route.groupId);
  const disciplineId = parseAsId.parse(route.disciplineId);
  if (departmentId === null || groupId === null || disciplineId === null) {
    notFound();
  }
  const t = await getTranslations(INTL_NAMESPACE);
  const sheets = await getDeputyDeanSheets({ groupId, disciplineId });

  return (
    <DeputyDeanPageLayout
      pageTitle={t('views.sheets')}
      breadcrumb={[
        getDeputyDeanReportPath({ view: DeputyDeanView.GroupLoad, departmentId, groupId }),
        t('navigation.group'),
      ]}
    >
      <DeputyDeanReportHeader
        parent={{ view: DeputyDeanView.GroupLoad, departmentId, groupId }}
        title={[t('views.sheets'), sheets[0]?.discipline.name, sheets[0]?.group.name].filter(Boolean).join(' · ')}
      />
      <DeputyDeanSheetsTable sheets={sheets} departmentId={departmentId} />
    </DeputyDeanPageLayout>
  );
}
