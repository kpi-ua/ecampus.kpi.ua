import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { type LecturerSessionSheetDetails } from '@/types/models/lecturer-session';
import { SessionSheetStatus } from '@/types/models/session-administration';

import { LecturerStudentRow } from './lecturer-student-row';

export const LecturerStudentsTable = ({ sheet, students }: LecturerSessionSheetDetails) => {
  const t = useTranslations('private.session-administration');
  const canEdit = sheet.status === SessionSheetStatus.Open;

  if (students.length === 0) {
    return <Paragraph className="my-0 py-8 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>;
  }

  return (
    <Table className="min-w-[38rem] [&_td]:px-4 [&_td]:py-2.5 [&_th]:h-10 [&_th]:px-4">
      <TableHeader>
        <TableRow>
          <TableHead>{t('rowNumber')}</TableHead>
          <TableHead>{t('name')}</TableHead>
          <TableHead>{t('points')}</TableHead>
          <TableHead>{t('attendance')}</TableHead>
          <TableHead>{t('notes')}</TableHead>
          {canEdit && <TableHead>{t('actions')}</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {students.map((student, index) =>
          canEdit ? (
            <LecturerStudentRow key={student.id} sheet={sheet} student={student} position={index + 1} />
          ) : (
            <TableRow key={student.id}>
              <TableCell>{index + 1}</TableCell>
              <TableCell>{student.name}</TableCell>
              <TableCell>{student.mark || EMPTY_VALUE}</TableCell>
              <TableCell>{student.attendance ? t(`attendanceValues.${student.attendance}`) : EMPTY_VALUE}</TableCell>
              <TableCell>{student.notes || EMPTY_VALUE}</TableCell>
            </TableRow>
          ),
        )}
      </TableBody>
    </Table>
  );
};
