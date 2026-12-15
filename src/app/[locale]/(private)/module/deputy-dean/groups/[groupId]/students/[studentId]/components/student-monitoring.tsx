'use client';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { getDeputyDeanGradeJournal } from '@/actions/deputy-dean.actions';
import { StudentMonitoringSheet } from '@/app/[locale]/(private)/module/deputy-dean/types';
import { Heading4, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
interface Props {
  studentId: number;
  sheets: StudentMonitoringSheet[];
}
export const StudentMonitoring = ({ studentId, sheets }: Props) => {
  const t = useTranslations('private.deputy-dean');
  const [sheet, setSheet] = useState<StudentMonitoringSheet | null>(null);
  const journal = useQuery({
    queryKey: ['deputy-dean-journal', studentId, sheet?.sheetId],
    queryFn: () => (sheet ? getDeputyDeanGradeJournal(studentId, sheet.sheetId) : null),
    enabled: !!sheet,
    retry: false,
  });
  const marks = journal.data?.data?.marks;
  if (sheet) {
    return (
      <div className="space-y-4 rounded-xl border p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button size="small" variant="secondary" onClick={() => setSheet(null)}>
            <ChevronLeft />
            {t('back')}
          </Button>
          <Heading4>
            {t('journal')} · {sheet.discipline}
          </Heading4>
        </div>
        {marks ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('date')}</TableHead>
                <TableHead>{t('columns.mark')}</TableHead>
                <TableHead>{t('assessment')}</TableHead>
                <TableHead>{t('columns.employee')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {marks.map((row, i) => (
                <TableRow key={i}>
                  <TableCell>{formatDate(row.assessmentDate) || EMPTY_VALUE}</TableCell>
                  <TableCell>{row.mark ?? EMPTY_VALUE}</TableCell>
                  <TableCell>{row.assessment}</TableCell>
                  <TableCell>{row.lecturer}</TableCell>
                </TableRow>
              ))}
              {!marks.length && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    {t('noMarks')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        ) : (
          <Paragraph className="text-center text-muted-foreground">
            {journal.isPending ? t('loading') : t(journal.data?.error ?? 'loadFailed')}
          </Paragraph>
        )}
      </div>
    );
  }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('columns.sheetName')}</TableHead>
          <TableHead>{t('year')}</TableHead>
          <TableHead>{t('columns.semester')}</TableHead>
          <TableHead>{t('columns.discipline')}</TableHead>
          <TableHead>{t('columns.employee')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sheets.map((item) => (
          <TableRow key={item.sheetId}>
            <TableCell>{item.sheetId}</TableCell>
            <TableCell>{item.studyYear}</TableCell>
            <TableCell>{item.semester}</TableCell>
            <TableCell>
              <button
                type="button"
                className="cursor-pointer text-left text-basic-blue underline"
                onClick={() => setSheet(item)}
              >
                {item.discipline}
              </button>
            </TableCell>
            <TableCell>{item.lecturers.join(', ')}</TableCell>
          </TableRow>
        ))}
        {!sheets.length && (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-muted-foreground">
              {t('empty')}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
};
