import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { parseAsInteger } from 'nuqs/server';

import { getDeputyDeanSheetMarks } from '@/actions/dean-deputy.actions';
import { DeputyDeanSheetMarksTable } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-sheet-marks-table';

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
  const departmentId = parseAsInteger.parseServerSide(query.departmentId);
  if (departmentId === null) {
    notFound();
  }
  const employeeId = Number(route.employeeId);
  const groupId = Number(route.groupId);
  const disciplineId = Number(route.disciplineId);
  const monitoringId = Number(route.monitoringId);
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
