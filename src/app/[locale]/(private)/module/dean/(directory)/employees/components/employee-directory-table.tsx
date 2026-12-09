import { getTranslations } from 'next-intl/server';

import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { type Employee } from '@/types/models/dean';

import { EmployeeStatusBadge } from './employee-status-badge';

export async function EmployeeDirectoryTable({ employees }: { employees: Employee[] }) {
  const [t, tEmployment] = await Promise.all([
    getTranslations('private.dean'),
    getTranslations('global.enums.employment-type'),
  ]);
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('name')}</TableHead>
          <TableHead>{t('department')}</TableHead>
          <TableHead>{t('position')}</TableHead>
          <TableHead>{t('employment')}</TableHead>
          <TableHead>{t('status')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <Show when={employees.length > 0} fallback={<TableEmptyRow colSpan={5}>{t('empty')}</TableEmptyRow>}>
          {employees.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.fullName ?? EMPTY_VALUE}</TableCell>
              <TableCell>{row.department ?? EMPTY_VALUE}</TableCell>
              <TableCell>{row.position ?? EMPTY_VALUE}</TableCell>
              <TableCell>
                {row.employment && tEmployment.has(row.employment) ? tEmployment(row.employment) : EMPTY_VALUE}
              </TableCell>
              <TableCell>
                <EmployeeStatusBadge status={row.status} />
              </TableCell>
            </TableRow>
          ))}
        </Show>
      </TableBody>
    </Table>
  );
}
