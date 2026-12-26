import { useTranslations } from 'next-intl';

import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { type StudentMonitoringSheet } from '@/types/models/dean';

interface Props {
  sheets: StudentMonitoringSheet[];
  studentId: number;
  onSelect?: (sheet: StudentMonitoringSheet) => void;
}

export function StudentMonitoringTable({ sheets, studentId, onSelect }: Props) {
  const t = useTranslations('private.dean');
  const handleSheetSelect = (sheet: StudentMonitoringSheet) => () => onSelect?.(sheet);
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
                {onSelect ? (
                  <button
                    type="button"
                    className="cursor-pointer text-left text-basic-blue underline underline-offset-2"
                    onClick={handleSheetSelect(row)}
                  >
                    {row.discipline || t('gradeJournal')}
                  </button>
                ) : (
                  <Link
                    className="text-basic-blue underline underline-offset-2"
                    href={'/module/dean/students/' + studentId + '/monitoring/' + row.sheetId}
                    prefetch={false}
                  >
                    {row.discipline || t('gradeJournal')}
                  </Link>
                )}
              </TableCell>
              <TableCell>{row.lecturers.join(', ') || EMPTY_VALUE}</TableCell>
            </TableRow>
          ))}
        </Show>
      </TableBody>
    </Table>
  );
}
