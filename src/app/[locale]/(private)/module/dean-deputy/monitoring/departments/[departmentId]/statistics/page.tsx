import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getDeputyDeanDepartmentStatistics } from '@/actions/dean-deputy.actions';
import { DeputyDeanStatistics } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-statistics';
import { loadStatisticsSearchParams } from '@/app/[locale]/(private)/module/dean-deputy/search-params';
import { parseAsId } from '@/lib/search-params';

const INTL_NAMESPACE = 'private.dean-deputy';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ semester?: string }>;
  params: Promise<{ locale: string; departmentId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('views.statistics') };
}

export default async function DepartmentStatisticsPage({ params, searchParams }: Props) {
  const departmentId = parseAsId.parse((await params).departmentId);
  if (departmentId === null) {
    notFound();
  }

  const [allItems, { semester }] = await Promise.all([
    getDeputyDeanDepartmentStatistics(departmentId),
    loadStatisticsSearchParams(searchParams),
  ]);
  return <DeputyDeanStatistics departmentId={departmentId} allItems={allItems} semester={semester} />;
}
