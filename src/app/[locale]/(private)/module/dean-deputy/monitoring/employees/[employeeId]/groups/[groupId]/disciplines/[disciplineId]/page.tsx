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
  params: Promise<{ locale: string; employeeId: string; groupId: string; disciplineId: string }>;
  searchParams: Promise<{ departmentId?: string | string[] }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('navigation.lecturerSheets') };
}

export default async function DisciplineSheetsPage({ params, searchParams }: Props) {
  const [route, query] = await Promise.all([params, searchParams]);
  const departmentId = parseAsId.parseServerSide(query.departmentId);
  if (departmentId === null) {
    notFound();
  }
  const employeeId = parseAsId.parse(route.employeeId);
  const groupId = parseAsId.parse(route.groupId);
  const disciplineId = parseAsId.parse(route.disciplineId);
  if (employeeId === null || groupId === null || disciplineId === null) {
    notFound();
  }
  const t = await getTranslations(INTL_NAMESPACE);
  const sheets = await getDeputyDeanSheets({ groupId, disciplineId, employeeId });

  return (
    <DeputyDeanPageLayout
      pageTitle={t('navigation.lecturerSheets')}
      breadcrumb={[
        getDeputyDeanReportPath({ view: DeputyDeanView.EmployeeLoad, departmentId, employeeId }),
        t('views.employee-load'),
      ]}
    >
      <DeputyDeanReportHeader
        parent={{ view: DeputyDeanView.EmployeeLoad, departmentId, employeeId }}
        title={[t('navigation.lecturerSheets'), sheets[0]?.discipline.name, sheets[0]?.group.name]
          .filter(Boolean)
          .join(' · ')}
      />
      <DeputyDeanSheetsTable sheets={sheets} departmentId={departmentId} employeeId={employeeId} />
    </DeputyDeanPageLayout>
  );
}
