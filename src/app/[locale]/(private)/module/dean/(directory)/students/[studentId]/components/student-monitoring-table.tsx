import { getTranslations } from 'next-intl/server';

import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { type StudentMonitoringSheet } from '@/types/models/dean';

interface Props {
  sheets: StudentMonitoringSheet[];
  studentId: number;
}

export async function StudentMonitoringTable({ sheets, studentId }: Props) {
  const t = await getTranslations('private.dean');
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('sheet')}</TableHead>
          <TableHead>{t('studyYear')}</TableHead>
          <TableHead>{t('semester')}</TableHead>
          <TableHead>{t('discipline')}</TableHead>
          <TableHead>{t('lecturer')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <Show when={sheets.length > 0} fallback={<TableEmptyRow colSpan={5}>{t('empty')}</TableEmptyRow>}>
          {sheets.map((row) => (
            <TableRow key={row.sheetId}>
              <TableCell>{row.sheetId ?? EMPTY_VALUE}</TableCell>
              <TableCell>{row.studyYear || EMPTY_VALUE}</TableCell>
              <TableCell>{row.semester ?? EMPTY_VALUE}</TableCell>
              <TableCell>
                <Link
                  className="text-basic-blue underline underline-offset-2"
                  href={'/module/dean/students/' + studentId + '/monitoring/' + row.sheetId}
                  prefetch={false}
                >
                  {row.discipline || t('gradeJournal')}
                </Link>
              </TableCell>
              <TableCell>{row.lecturers.join(', ') || EMPTY_VALUE}</TableCell>
            </TableRow>
          ))}
        </Show>
      </TableBody>
    </Table>
  );
}
