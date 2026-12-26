import { useTranslations } from 'next-intl';

import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import { type StudentGradeJournal } from '@/types/models/dean';

export const StudentJournalTable = ({ marks }: Pick<StudentGradeJournal, 'marks'>) => {
  const t = useTranslations('private.dean');
  return (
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
        {marks.length === 0 && <TableEmptyRow colSpan={4}>{t('empty')}</TableEmptyRow>}
        {marks.map((row, index) => (
          <TableRow key={index}>
            <TableCell>{formatDate(row.assessmentDate) || EMPTY_VALUE}</TableCell>
            <TableCell>{row.mark ?? EMPTY_VALUE}</TableCell>
            <TableCell>{row.assessment || EMPTY_VALUE}</TableCell>
            <TableCell>{row.lecturer || EMPTY_VALUE}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
