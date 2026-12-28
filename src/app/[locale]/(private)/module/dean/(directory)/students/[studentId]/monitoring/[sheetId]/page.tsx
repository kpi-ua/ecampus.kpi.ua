import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getDeanGradeJournal } from '@/actions/dean.actions';
import { CaretLeftRegular } from '@/app/images';
import { Heading2, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { type LocaleProps } from '@/types/locale-props';

import { DeanPageLayout } from '../../../../../components/dean-page-layout';
import { StudentJournalTable } from '../../components/student-journal-table';

const INTL_NAMESPACE = 'private.dean';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('gradeJournal') };
}

interface Props {
  params: Promise<{ studentId: string; sheetId: string }>;
}

export default async function StudentGradeJournalPage({ params }: Props) {
  const { studentId, sheetId } = await params;
  const id = Number(studentId);
  const sheet = Number(sheetId);

  const journal = await getDeanGradeJournal(id, sheet);
  if (!journal) {
    notFound();
  }

  const t = await getTranslations(INTL_NAMESPACE);

  return (
    <DeanPageLayout studentName={journal.studentName}>
      <Card className="grid min-w-0 gap-6 rounded-3xl p-4 sm:p-6">
        <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
          <Button asChild variant="secondary" size="small" icon={<CaretLeftRegular aria-hidden />}>
            <Link href={`/module/dean/students/${id}?tab=monitoring`}>{t('backToMonitoring')}</Link>
          </Button>
          <div className="grid gap-2">
            <Heading2 className="text-2xl leading-8 lg:text-2xl lg:leading-8">{t('gradeJournal')}</Heading2>
            <Paragraph className="my-0">
              {t('sheet')} {journal.discipline || EMPTY_VALUE}
            </Paragraph>
          </div>
        </div>
        <StudentJournalTable marks={journal.marks} />
      </Card>
    </DeanPageLayout>
  );
}
