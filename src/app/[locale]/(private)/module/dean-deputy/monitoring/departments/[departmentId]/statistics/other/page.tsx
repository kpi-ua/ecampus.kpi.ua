import { getTranslations } from 'next-intl/server';

import { getDeputyDeanOtherDepartmentStatistics } from '@/actions/dean-deputy.actions';
import { DeputyDeanStatistics } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-statistics';

const INTL_NAMESPACE = 'private.dean-deputy';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ semester?: string }>;
  params: Promise<{ locale: string; departmentId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('navigation.outwardStatistics') };
}

export default async function OutwardStatisticsPage({ params, searchParams }: Props) {
  const departmentId = Number((await params).departmentId);

  const [allItems, { semester }] = await Promise.all([
    getDeputyDeanOtherDepartmentStatistics(departmentId),
    searchParams,
  ]);
  return <DeputyDeanStatistics departmentId={departmentId} allItems={allItems} semester={semester} outward />;
}
