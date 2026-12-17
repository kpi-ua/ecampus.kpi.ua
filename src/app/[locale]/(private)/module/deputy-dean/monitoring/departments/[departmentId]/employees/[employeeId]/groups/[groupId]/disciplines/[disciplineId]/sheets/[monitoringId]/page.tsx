import { getTranslations } from 'next-intl/server';

import { getDeputyDeanSheetMarks } from '@/actions/deputy-dean.actions';
import { DeputyDeanSheetMarksTable } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-sheet-marks-table';

const INTL_NAMESPACE = 'private.deputy-dean';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{
    locale: string;
    departmentId: string;
    employeeId: string;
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

export default async function MonitoringPage({ params }: Props) {
  const route = await params;
  const departmentId = Number(route.departmentId);
  const employeeId = Number(route.employeeId);
  const groupId = Number(route.groupId);
  const disciplineId = Number(route.disciplineId);
  const monitoringId = Number(route.monitoringId);
  const items = await getDeputyDeanSheetMarks(monitoringId);
  return (
    <DeputyDeanSheetMarksTable
      monitoringId={monitoringId}
      marks={items}
      departmentId={departmentId}
      groupId={groupId}
      disciplineId={disciplineId}
      employeeId={employeeId}
    />
  );
}
