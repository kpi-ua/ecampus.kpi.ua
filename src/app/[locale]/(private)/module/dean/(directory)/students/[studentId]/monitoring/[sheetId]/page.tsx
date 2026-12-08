import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getDeanGradeJournal } from '@/actions/dean.actions';
import { Heading2, Paragraph } from '@/components/typography';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import { type LocaleProps } from '@/types/locale-props';

import { DeanPageLayout } from '../../../../../components/dean-page-layout';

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

  if (!/^[1-9]\d*$/.test(studentId) || !/^[1-9]\d*$/.test(sheetId) || id > 2147483647 || sheet > 2147483647) {
    notFound();
  }

  const journal = await getDeanGradeJournal(id, sheet);
  if (!journal) {
    notFound();
  }

  const t = await getTranslations(INTL_NAMESPACE);

  return (
    <DeanPageLayout studentName={journal.studentName}>
      <Card className="grid min-w-0 gap-6 rounded-3xl p-4 sm:p-6">
        <div className="grid gap-2">
          <Heading2 className="text-2xl leading-8 lg:text-2xl lg:leading-8">{t('gradeJournal')}</Heading2>
          <Paragraph className="my-0">
            {t('sheet')} {journal.sheetId} · {journal.discipline || EMPTY_VALUE}
          </Paragraph>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('date')}</TableHead>
              <TableHead>{t('grade')}</TableHead>
              <TableHead>{t('assessment')}</TableHead>
              <TableHead>{t('lecturer')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {journal.marks.length === 0 && <TableEmptyRow colSpan={4}>{t('empty')}</TableEmptyRow>}
            {journal.marks.map((row, index) => (
              <TableRow key={index}>
                <TableCell>{formatDate(row.assessmentDate) || EMPTY_VALUE}</TableCell>
                <TableCell>{row.mark ?? EMPTY_VALUE}</TableCell>
                <TableCell>{row.assessment || EMPTY_VALUE}</TableCell>
                <TableCell>{row.lecturer || EMPTY_VALUE}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </DeanPageLayout>
  );
}
