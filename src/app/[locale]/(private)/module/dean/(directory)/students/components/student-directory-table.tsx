import { getTranslations } from 'next-intl/server';

import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { type StudentDirectoryEntry } from '@/types/models/dean';

export async function StudentDirectoryTable({ students }: { students: StudentDirectoryEntry[] }) {
  const t = await getTranslations('private.dean');
  const tEducationLevel = await getTranslations('global.enums.education-level');
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-2/5">{t('name')}</TableHead>
          <TableHead>{t('group')}</TableHead>
          <TableHead>{t('course')}</TableHead>
          <TableHead>{t('educationLevel')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <Show when={students.length > 0} fallback={<TableEmptyRow colSpan={4}>{t('empty')}</TableEmptyRow>}>
          {students.map((row) => (
            <TableRow key={row.id}>
              <TableCell>
                {
                  <Link
                    className="text-basic-blue underline underline-offset-2"
                    href={'/module/dean/students/' + row.id}
                  >
                    {row.fullName}
                  </Link>
                }
              </TableCell>
              <TableCell>{row.groupName ?? EMPTY_VALUE}</TableCell>
              <TableCell>{row.course ?? EMPTY_VALUE}</TableCell>
              <TableCell>
                {row.educationLevel && tEducationLevel.has(row.educationLevel)
                  ? tEducationLevel(row.educationLevel)
                  : EMPTY_VALUE}
              </TableCell>
            </TableRow>
          ))}
        </Show>
      </TableBody>
    </Table>
  );
}
