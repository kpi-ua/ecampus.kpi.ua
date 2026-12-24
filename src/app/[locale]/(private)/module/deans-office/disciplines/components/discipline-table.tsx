import { getTranslations } from 'next-intl/server';

import { Table, TableBody, TableHead, TableHeader, TableCell, TableRow } from '@/components/ui/table';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { type DeansOfficeDiscipline } from '@/types/models/deans-office';

import { OfficeEmptyRow } from '../../components/office-empty-row';
import { INTL_NAMESPACE } from '../../constants';
import { AttestationSemesterSelect } from './attestation-semester-select';

interface Props {
  rows: DeansOfficeDiscipline[] | null;
  department?: string;
}

export async function DisciplineTable({ rows, department }: Props) {
  const t = await getTranslations(INTL_NAMESPACE);

  return (
    <Table className="[&_td]:py-2 [&_th]:h-10">
      <TableHeader>
        <TableRow>
          {(['discipline', 'department', 'lecturers', 'groupList', 'attestationSemester'] as const).map((label) => (
            <TableHead key={label}>{t(label)}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {!rows?.length && (
          <OfficeEmptyRow
            colSpan={5}
            title={t(rows ? 'noRows' : 'chooseFilters')}
            description={t(rows ? 'noRowsHint' : 'filterHint')}
          />
        )}
        {rows?.map((row) => (
          <TableRow key={row.id}>
            <TableCell>{row.name}</TableCell>
            <TableCell>{department}</TableCell>
            <TableCell>{row.lecturers.join(', ') || EMPTY_VALUE}</TableCell>
            <TableCell>{row.groupNames.join(', ') || EMPTY_VALUE}</TableCell>
            <TableCell className="w-56 min-w-52">
              <AttestationSemesterSelect id={row.id} semester={row.attestationSemester} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
