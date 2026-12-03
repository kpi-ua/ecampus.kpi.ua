'use client';

import { useTranslations } from 'next-intl';
import { objectify, listify } from 'radash';
import { useState } from 'react';

import { Paragraph } from '@/components/typography';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { useTableSort } from '@/hooks/use-table-sort';

import { AttestationReportGroup, AttestationReportQuery } from '../types';
import { ReportExportButton } from './report-export-button';

interface Props {
  groups: AttestationReportGroup[];
  query: AttestationReportQuery;
}

const columns = [
  { key: 'course', label: 'course' },
  { key: 'name', label: 'group' },
  { key: 'curator', label: 'curator' },
  { key: 'details', label: 'details' },
] as const;

export const ReportGroupsTable = ({ groups, query }: Props) => {
  const t = useTranslations('private.attestation-reports');
  const [filters, setFilters] = useState(() =>
    objectify(
      columns,
      ({ key }) => key,
      () => '',
    ),
  );
  const courses = [...new Set(groups.map(({ course }) => course))].sort((a, b) => a - b);
  const selectedCourse = courses.find((course) => String(course) === filters.course);
  const filteredRows = groups.filter((row) =>
    listify(filters, (key, value) =>
      key === 'course'
        ? selectedCourse === undefined || row.course === selectedCourse
        : String(row[key])
            .toLocaleLowerCase()
            .includes((value ?? '').trim().toLocaleLowerCase()),
    ).every(Boolean),
  );
  const { sortedRows, sortHandlers } = useTableSort(filteredRows, undefined, ['course', 'name', 'curator', 'details']);
  return (
    <Show
      when={groups.length > 0}
      fallback={<Paragraph className="my-0 py-8 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>}
    >
      <Table className="min-w-[760px] [&_th]:h-10">
        <TableHeader>
          <TableRow>
            {columns.map(({ key, label }) => (
              <TableHead
                key={key}
                className={key === 'curator' ? 'w-[36%]' : undefined}
                sortHandlers={sortHandlers}
                sortHeader={key}
              >
                {t(label)}
              </TableHead>
            ))}
            <TableHead>{t('results')}</TableHead>
          </TableRow>
          <TableRow>
            {columns.map(({ key, label }) => (
              <TableCell key={key}>
                {key === 'course' ? (
                  <Select
                    value={selectedCourse === undefined ? 'all' : String(selectedCourse)}
                    onValueChange={(value) => setFilters((current) => ({ ...current, course: value }))}
                  >
                    <SelectTrigger
                      variant="small"
                      className="w-max gap-2 bg-white text-left [&>span]:whitespace-nowrap [&>svg]:shrink-0"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('course-filter-all')}</SelectItem>
                      {courses.map((course) => (
                        <SelectItem key={course} value={String(course)}>
                          {course}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    placeholder={t(key === 'name' ? 'group-filter' : label)}
                    size="small"
                    className="bg-white"
                    value={filters[key] ?? ''}
                    onChange={(event) => setFilters((current) => ({ ...current, [key]: event.target.value }))}
                  />
                )}
              </TableCell>
            ))}
            <TableCell />
          </TableRow>
        </TableHeader>
        <TableBody>
          <Show when={sortedRows.length === 0}>
            <TableRow>
              <TableCell colSpan={columns.length + 1} className="text-center text-muted-foreground">
                {t('empty')}
              </TableCell>
            </TableRow>
          </Show>
          {sortedRows.map((row) => (
            <TableRow key={row.id}>
              {columns.map(({ key }) => (
                <TableCell key={key}>{row[key]}</TableCell>
              ))}
              <TableCell>
                <ReportExportButton query={{ ...query, groupId: row.id }} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Show>
  );
};
