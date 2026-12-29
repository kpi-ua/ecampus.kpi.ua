import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { type BravoVkEmployee } from '@/types/models/bravo-vk';

import { allowedNameCharacters } from '../constants';

interface Props {
  highlightInvalid?: boolean;
  onEmployee: (id: number) => void;
  employees: BravoVkEmployee[];
}

export const BravoVkEmployeeTable = ({ onEmployee, employees, highlightInvalid = false }: Props) => {
  const t = useTranslations('private.bravo-vk');

  const renderName = (name: string) => {
    if (!highlightInvalid || !name) {
      return name || EMPTY_VALUE;
    }

    return (
      <span>
        {Array.from(name, (character, index) =>
          allowedNameCharacters.has(character) ? (
            character
          ) : (
            <strong key={index} className="font-bold text-red-600">
              {character}
            </strong>
          ),
        )}
      </span>
    );
  };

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
              <Button size="small" variant="tertiary" onClick={() => onEmployee(employee.id)}>
                {employee.lastName ? renderName(employee.lastName) : employee.id}
              </Button>
            </TableCell>
            <TableCell>{renderName(employee.firstName)}</TableCell>
            <TableCell>{renderName(employee.middleName)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
