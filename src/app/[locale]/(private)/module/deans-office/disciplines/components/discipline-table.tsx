import { type SearchParams } from 'nuqs/server';

import { getDeansOfficeDisciplines, getDeansOfficePrograms } from '@/actions/deans-office.actions';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { cn } from '@/lib/utils';

import { AttestationFilters } from '../../components/attestation-filters';
import { DeansOfficeSelect } from '../../components/deans-office-select';
import { loadDeansOfficeFilters } from '../../load-filters';
import { AttestationSemesterSelect } from './attestation-semester-select';

export async function DisciplineTable({
  searchParams,
  missing = false,
}: {
  searchParams: Promise<SearchParams>;
  missing?: boolean;
}) {
  const { params, options, t, departmentId, semester, periodTypeId } = await loadDeansOfficeFilters(searchParams);

  if (!options.faculties.length) {
    return <Paragraph>{t('noFaculty')}</Paragraph>;
  }

  const programs = departmentId ? await getDeansOfficePrograms(departmentId) : [];
  const programId = programs.find((program) => program.id === params.programId)?.id;
  const filters = departmentId && programId && (!missing || periodTypeId) ? { departmentId, programId } : null;
  const [rows, allDisciplines] = filters
    ? await Promise.all([
        getDeansOfficeDisciplines(missing ? { ...filters, semester, periodTypeId } : filters),
        missing ? getDeansOfficeDisciplines({ ...filters, semester }) : [],
      ])
    : [[], []];
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className={cn('grid items-end gap-4 sm:grid-cols-2', missing && 'lg:grid-cols-4')}>
        <DeansOfficeSelect name="departmentId" label={t('department')} options={options.departments} />
        <DeansOfficeSelect name="programId" label={t('program')} options={programs} />
        {missing && (
          <AttestationFilters semester={semester} periodTypeId={periodTypeId} periodTypes={options.periodTypes} />
        )}
      </div>
      <Show when={!!filters}>
        {missing && (
          <Paragraph>{t('missingSummary', { missing: rows.length, total: allDisciplines.length })}</Paragraph>
        )}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-1/2">{t('discipline')}</TableHead>
              {!missing && (
                <TableHead className="w-52 min-w-52 whitespace-nowrap">{t('attestationSemester')}</TableHead>
              )}
              <TableHead>{t('lecturers')}</TableHead>
              <TableHead>{t('groupList')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <Show
              when={rows.length > 0}
              fallback={<TableEmptyRow colSpan={missing ? 3 : 4}>{t('empty')}</TableEmptyRow>}
            >
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="wrap-anywhere">{row.name}</TableCell>
                  {!missing && (
                    <TableCell>
                      <AttestationSemesterSelect id={row.id} semester={row.attestationSemester} />
                    </TableCell>
                  )}
                  <TableCell>{row.lecturers.join(', ') || EMPTY_VALUE}</TableCell>
                  <TableCell>{row.groupNames.join(', ') || EMPTY_VALUE}</TableCell>
                </TableRow>
              ))}
            </Show>
          </TableBody>
        </Table>
      </Show>
    </div>
  );
}
