import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getDeputyDeanEmployeeDisciplines, getDeputyDeanEmployeeActivity } from '@/actions/dean-deputy.actions';
import { DeputyDeanPageLayout } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-page-layout';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-report-header';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/dean-deputy/utils/report-path';
import { Heading3 } from '@/components/typography';
import { parseAsId } from '@/lib/search-params';

import { DeputyDeanEmployeeActivityTable } from './components/dean-deputy-employee-activity-table';
import { DeputyDeanEmployeeDisciplinesTable } from './components/dean-deputy-employee-disciplines-table';

const INTL_NAMESPACE = 'private.dean-deputy';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ locale: string; employeeId: string }>;
  searchParams: Promise<{ departmentId?: string | string[] }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('views.employee-load') };
}

export default async function EmployeeDisciplinesPage({ params, searchParams }: Props) {
  const [route, query] = await Promise.all([params, searchParams]);
  const departmentId = parseAsId.parseServerSide(query.departmentId);
  if (departmentId === null) {
    notFound();
  }
  const employeeId = parseAsId.parse(route.employeeId);
  if (employeeId === null) {
    notFound();
  }
  const t = await getTranslations(INTL_NAMESPACE);
  const [employeeDisciplines, activity] = await Promise.all([
    getDeputyDeanEmployeeDisciplines(employeeId),
    getDeputyDeanEmployeeActivity(employeeId),
  ]);

  return (
    <DeputyDeanPageLayout
      pageTitle={t('views.employee-load')}
      breadcrumb={[
        getDeputyDeanReportPath({ view: DeputyDeanView.Employees, departmentId }),
        t('navigation.lecturers'),
      ]}
    >
      <DeputyDeanReportHeader
        parent={{ view: DeputyDeanView.Employees, departmentId }}
        title={[t('views.employee-load'), employeeDisciplines[0]?.employee.name].filter(Boolean).join(': ')}
      />
      <DeputyDeanEmployeeDisciplinesTable disciplines={employeeDisciplines} departmentId={departmentId} />
      <hr />
      <Heading3>{t('views.activity')}</Heading3>
      <DeputyDeanEmployeeActivityTable activity={activity} />
    </DeputyDeanPageLayout>
  );
}
