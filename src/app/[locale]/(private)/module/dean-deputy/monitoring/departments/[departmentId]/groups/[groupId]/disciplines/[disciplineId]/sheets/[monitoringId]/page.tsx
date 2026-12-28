import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getDeputyDeanSheetMarks } from '@/actions/dean-deputy.actions';
import { DeputyDeanSheetMarksTable } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-sheet-marks-table';
import { parseAsId } from '@/lib/search-params';

const INTL_NAMESPACE = 'private.dean-deputy';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{
    locale: string;
    departmentId: string;
    groupId: string;
    disciplineId: string;
    monitoringId: string;
  }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('views.sheet') };
}

export default async function SheetMarksPage({ params }: Props) {
  const route = await params;
  const departmentId = parseAsId.parse(route.departmentId);
  const groupId = parseAsId.parse(route.groupId);
  const disciplineId = parseAsId.parse(route.disciplineId);
  const monitoringId = parseAsId.parse(route.monitoringId);
  if (departmentId === null || groupId === null || disciplineId === null || monitoringId === null) {
    notFound();
  }
  const sheetMarks = await getDeputyDeanSheetMarks(monitoringId);

  return (
    <DeputyDeanSheetMarksTable
      monitoringId={monitoringId}
      marks={sheetMarks}
      departmentId={departmentId}
      groupId={groupId}
      disciplineId={disciplineId}
    />
  );
}
