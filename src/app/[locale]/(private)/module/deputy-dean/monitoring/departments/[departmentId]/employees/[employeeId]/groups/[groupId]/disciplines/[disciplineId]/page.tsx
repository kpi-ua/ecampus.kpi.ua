import { getTranslations } from 'next-intl/server';

import { getDeputyDeanSheets } from '@/actions/deputy-dean.actions';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-report-header';
import { DeputyDeanTabs } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-tabs';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/deputy-dean/constants';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/deputy-dean/utils/report-path';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2 } from '@/components/typography';

import { DeputyDeanEmployeeSheetsTable } from './components/deputy-dean-employee-sheets-table';
const INTL_NAMESPACE = 'private.deputy-dean';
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
    <SubLayout
      pageTitle={t('navigation.lecturerSheets')}
      breadcrumbs={[
        [getDeputyDeanReportPath({ view: DeputyDeanView.Groups }), t('title')],
        [
          getDeputyDeanReportPath({ view: DeputyDeanView.EmployeeLoad, departmentId, employeeId }),
          t('views.employee-load'),
        ],
      ]}
    >
      <div className="col-span-full flex w-full min-w-0 flex-col gap-4 pb-8">
        <Heading2>{t('title')}</Heading2>
        <DeputyDeanTabs section="monitoring">
          <DeputyDeanReportHeader
            parent={{ view: DeputyDeanView.EmployeeLoad, departmentId, employeeId }}
            title={[t('navigation.lecturerSheets'), items[0]?.discipline.name, items[0]?.group.name]
              .filter(Boolean)
              .join(' · ')}
          />
          <DeputyDeanEmployeeSheetsTable sheets={items} departmentId={departmentId} employeeId={employeeId} />
        </DeputyDeanTabs>
      </div>
    </SubLayout>
  );
}
