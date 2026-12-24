'use client';

import { useTranslations } from 'next-intl';
import { listify, objectify, select } from 'radash';
import { useMemo, useState } from 'react';

import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useTableSort } from '@/hooks/use-table-sort';

import { AttestationReportGroup, AttestationReportQuery, AttestationReportStudent } from '../types';
import { ReportExportButton } from './report-export-button';

interface Props {
  groups: AttestationReportGroup[];
  query: AttestationReportQuery;
  students: AttestationReportStudent[];
}

interface StudentRow extends AttestationReportGroup {
  studentId: number;
  fullName: string;
}

const columns = [
  { key: 'fullName', label: 'student' },
  { key: 'course', label: 'course' },
  { key: 'name', label: 'group' },
  { key: 'curator', label: 'curator' },
  { key: 'details', label: 'details' },
] as const;

export const ReportStudentsTable = ({ groups, query, students }: Props) => {
  const t = useTranslations('private.attestation-reports');
  const [filters, setFilters] = useState(() =>
    objectify(
      columns,
      ({ key }) => key,
      () => '',
    ),
  );
  const rows = useMemo((): StudentRow[] => {
    const groupsById = objectify(groups, (item) => item.id);
    return select(
      students,
      (student) => ({ ...groupsById[student.groupId], studentId: student.studentId, fullName: student.fullName }),
      (student) => !!groupsById[student.groupId],
    );
  }, [groups, students]);
  const filteredRows = useMemo(
    () =>
      rows.filter((row) =>
        listify(filters, (key, value) =>
          String(row[key])
            .toLocaleLowerCase()
            .includes((value ?? '').trim().toLocaleLowerCase()),
        ).every(Boolean),
      ),
    [rows, filters],
  );
  const { sortedRows, sortHandlers } = useTableSort(filteredRows, undefined, [
    'fullName',
    'course',
    'name',
    'curator',
    'details',
  ]);
  return (
    <Table className="min-w-[760px] [&_th]:h-10">
      <TableHeader>
        <TableRow>
          {columns.map(({ key, label }) => (
            <TableHead key={key} sortHandlers={sortHandlers} sortHeader={key}>
              {t(label)}
            </TableHead>
          ))}
          <TableHead>{t('results')}</TableHead>
        </TableRow>
        <TableRow>
          {columns.map(({ key, label }) => (
            <TableCell key={key}>
              <Input
                aria-label={t(label)}
                placeholder={t(label)}
                size="small"
                className="bg-white"
                value={filters[key] ?? ''}
                onChange={(event) => setFilters((current) => ({ ...current, [key]: event.target.value }))}
              />
            </TableCell>
          ))}
          <TableCell />
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedRows.map((row) => (
          <TableRow key={row.studentId}>
            {columns.map(({ key }) => (
              <TableCell key={key}>{row[key]}</TableCell>
            ))}
            <TableCell>
              <ReportExportButton query={{ ...query, studentId: row.studentId }} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
