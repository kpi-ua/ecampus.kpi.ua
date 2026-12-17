import { getTranslations } from 'next-intl/server';

import { getDeputyDeanDepartments } from '@/actions/dean-deputy.actions';
import { redirect } from '@/i18n/routing';

import { DeputyDeanView } from '../../constants';
import { getDeputyDeanReportPath } from '../../utils/report-path';

const INTL_NAMESPACE = 'private.dean-deputy';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('navigation.lecturers') };
}

export default async function MonitoringPage({ params }: Props) {
  const [{ locale }, departments] = await Promise.all([params, getDeputyDeanDepartments()]);
  const first = departments[0];
  redirect({
    locale,
    href: getDeputyDeanReportPath(
      first
        ? { view: DeputyDeanView.DepartmentEmployees, departmentId: first.id }
        : { view: DeputyDeanView.MonitoringGroups },
    ),
  });
}
