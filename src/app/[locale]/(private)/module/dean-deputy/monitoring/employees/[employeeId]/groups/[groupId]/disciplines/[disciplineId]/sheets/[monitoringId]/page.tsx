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
    employeeId: string;
    groupId: string;
    disciplineId: string;
    monitoringId: string;
  }>;
  searchParams: Promise<{ departmentId?: string | string[] }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('views.sheet') };
}

export default async function SheetMarksPage({ params, searchParams }: Props) {
  const [route, query] = await Promise.all([params, searchParams]);
  const departmentId = parseAsId.parseServerSide(query.departmentId);
  if (departmentId === null) {
    notFound();
  }
  const employeeId = parseAsId.parse(route.employeeId);
  const groupId = parseAsId.parse(route.groupId);
  const disciplineId = parseAsId.parse(route.disciplineId);
  const monitoringId = parseAsId.parse(route.monitoringId);
  if (employeeId === null || groupId === null || disciplineId === null || monitoringId === null) {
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
      employeeId={employeeId}
    />
  );
}
