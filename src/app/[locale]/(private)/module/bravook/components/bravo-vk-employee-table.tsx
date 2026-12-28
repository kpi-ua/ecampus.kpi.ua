import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { type BravoVkEmployee } from '@/types/models/bravo-vk';

import { BRAVO_VK_PATH } from '../routes';

interface Props {
  employees: BravoVkEmployee[];
}

export const BravoVkEmployeeTable = ({ employees }: Props) => {
  const t = useTranslations('private.bravo-vk');

  if (employees.length === 0) {
    return <Paragraph className="my-0 py-8 text-center text-muted-foreground">{t('empty')}</Paragraph>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('employeeId')}</TableHead>
          <TableHead>{t('lastName')}</TableHead>
          <TableHead>{t('firstName')}</TableHead>
          <TableHead>{t('middleName')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {employees.map((employee) => (
          <TableRow key={employee.id}>
            <TableCell>{employee.id}</TableCell>
            <TableCell>
              <Link prefetch={false} className="underline" href={`${BRAVO_VK_PATH}/employees/${employee.id}`}>
                {employee.lastName || employee.id}
              </Link>
            </TableCell>
            <TableCell>{employee.firstName || EMPTY_VALUE}</TableCell>
            <TableCell>{employee.middleName || EMPTY_VALUE}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
