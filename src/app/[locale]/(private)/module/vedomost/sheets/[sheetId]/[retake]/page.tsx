import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getLecturerSessionSheet } from '@/actions/lecturer-session.actions';
import { LecturerStudentsTable } from '@/app/[locale]/(private)/module/vedomost/components/lecturer-students-table';
import { LECTURER_SESSION_NAMESPACE, LECTURER_SESSION_PATH } from '@/app/[locale]/(private)/module/vedomost/constants';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading1 } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import { SessionSheetStatus } from '@/types/models/session-administration';

interface Props {
  params: Promise<{ locale: string; sheetId: string; retake: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'private.session-administration' });
  return { title: t('sheet') };
}

export default async function LecturerSessionSheetPage({ params }: Props) {
  const { sheetId, retake } = await params;
  if (!/^[012]$/.test(retake) || sheetId.length > 64) {
    notFound();
  }

  const [details, page, t] = await Promise.all([
    getLecturerSessionSheet(sheetId, Number(retake)),
    getTranslations(LECTURER_SESSION_NAMESPACE),
    getTranslations('private.session-administration'),
  ]);
  if (!details) {
    notFound();
  }

  const { sheet, students } = details;
  const fields = [
    [t('number'), sheet.number],
    [t('group'), sheet.group],
    [t('assessment'), sheet.assessment.name],
    [t('retake'), sheet.retake === 0 ? t('main') : t('retakeOption', { number: sheet.retake })],
    [t('opensAt'), formatDate(sheet.opensAt)],
    [t('examAt'), formatDate(sheet.examAt)],
    [t('closesAt'), formatDate(sheet.closesAt)],
  ];

  return (
    <SubLayout pageTitle={t('sheet')} breadcrumbs={[[LECTURER_SESSION_PATH, page('title')]]} className="block">
      <Card className="flex min-w-0 flex-col gap-6 rounded-3xl p-4 sm:p-6">
        <Button asChild size="small" variant="tertiary" className="self-start">
          <Link href={LECTURER_SESSION_PATH}>{t('backToSheets')}</Link>
        </Button>
        <div className="flex flex-wrap items-center gap-3">
          <Heading1 className="my-0 text-2xl lg:text-3xl">{sheet.discipline.name || t('sheet')}</Heading1>
          <Badge variant={sheet.status === SessionSheetStatus.Open ? 'success' : 'neutral'}>{t(sheet.status)}</Badge>
        </div>
        <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2 md:grid-cols-4">
          {fields.map(([label, value]) => (
            <div key={label} className="space-y-1">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium">{value || EMPTY_VALUE}</dd>
            </div>
          ))}
        </dl>
        <LecturerStudentsTable sheet={sheet} students={students} />
      </Card>
    </SubLayout>
  );
}
