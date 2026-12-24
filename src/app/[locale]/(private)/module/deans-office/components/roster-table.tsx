'use client';

import { useTranslations } from 'next-intl';
import { useMemo, useState, type ChangeEvent, type ReactNode } from 'react';

import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { type EntityIdName } from '@/types/models/entity-id-name';

import { INTL_NAMESPACE } from '../constants';
import { getSelectOptions } from '../utils/get-select-options';
import { OfficeEmptyRow } from './office-empty-row';
import { StudentGroupButton } from './student-group-button';

interface Props {
  group?: EntityIdName;
  groups: EntityIdName[];
  students: EntityIdName[];
  children: ReactNode;
}

export function RosterTable({ group, groups, students, children }: Props) {
  const t = useTranslations(INTL_NAMESPACE);
  const [search, setSearch] = useState('');
  const term = search.trim().toLowerCase();
  const rows = !term ? students : students.filter((student) => student.name.toLowerCase().includes(term));
  const destinations = useMemo(() => getSelectOptions(groups, group?.id), [groups, group?.id]);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => setSearch(event.target.value);

  return (
    <>
      <div className="flex flex-col gap-4 xl:grid xl:grid-cols-[minmax(0,2fr)_9rem_10rem_minmax(0,1.5fr)]">
        {children}
        <Input
          size="small"
          disabled={!group}
          placeholder={t('searchRoster')}
          value={search}
          onChange={handleSearchChange}
        />
      </div>

      <Table className="[&_td]:py-2 [&_th]:h-10">
        <TableHeader>
          <TableRow>
            <TableHead className="w-20">#</TableHead>
            <TableHead>{t('student')}</TableHead>
            <TableHead className="w-px">{t('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!group ? (
            <OfficeEmptyRow colSpan={3} title={t('chooseRoster')} description={t('chooseRosterHint')} />
          ) : (
            rows.length === 0 && (
              <OfficeEmptyRow
                colSpan={3}
                title={t(term ? 'noResults' : 'empty')}
                description={t(term ? 'noRosterMatch' : 'emptyRoster', { group: group.name })}
              />
            )
          )}
          {group &&
            rows.map((student, index) => (
              <TableRow key={student.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{student.name}</TableCell>
                <TableCell>
                  <div className="flex gap-3">
                    <StudentGroupButton student={student} group={group} destinations={destinations} />
                    <StudentGroupButton student={student} group={group} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </>
  );
}
