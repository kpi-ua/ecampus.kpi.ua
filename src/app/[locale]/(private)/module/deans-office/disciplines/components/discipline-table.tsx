import { type SearchParams } from 'nuqs/server';
import qs from 'query-string';

import { getDeansOfficeDisciplines, getDeansOfficePrograms } from '@/actions/deans-office.actions';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableHead, TableHeader, TableCell, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { cn } from '@/lib/utils';

import { AttestationFilters } from '../../components/attestation-filters';
import { DeansOfficeSelect } from '../../components/deans-office-select';
import { OfficeEmptyRow } from '../../components/office-empty-row';
import { OfficeSummary } from '../../components/office-summary';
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
  const rows = filters
    ? await getDeansOfficeDisciplines(missing ? { ...filters, semester, periodTypeId } : filters)
    : [];
  const department = options.departments.find((item) => item.id === departmentId)?.name;
  const path = '/module/deans-office/disciplines';
  const query = qs.stringify(await searchParams);
  return (
    <>
      <OfficeSummary title={t('disciplines')} faculties={options.faculties} />

      <div className={cn('grid items-end gap-4 sm:grid-cols-2', missing && 'lg:grid-cols-4')}>
        <DeansOfficeSelect name="departmentId" label={t('graduating')} options={options.departments} />
        <DeansOfficeSelect name="programId" label={t('program')} options={programs} />
        {missing && (
          <AttestationFilters semester={semester} periodTypeId={periodTypeId} periodTypes={options.periodTypes} />
        )}
      </div>
      <Tabs value={missing ? 'missing' : 'all'} activationMode="manual">
        <TabsList size="small">
          <TabsTrigger value="all" asChild>
            <Link href={path + '?' + query}>{t('disciplineSettings')}</Link>
          </TabsTrigger>
          <TabsTrigger value="missing" asChild>
            <Link href={path + '/missing?' + query}>{t('missing')}</Link>
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Table className="[&_td]:py-2 [&_th]:h-10">
        <TableHeader>
          <TableRow>
            {(['discipline', 'department', 'lecturers', 'groupList', 'attestationSemester'] as const).map((label) => (
              <TableHead key={label}>{t(label)}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {!rows.length && (
            <OfficeEmptyRow
              colSpan={5}
              title={t(filters ? 'noRows' : 'chooseFilters')}
              description={t(filters ? 'noRowsHint' : 'filterHint')}
            />
          )}
          {rows.map((row) => (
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
    </>
  );
}
