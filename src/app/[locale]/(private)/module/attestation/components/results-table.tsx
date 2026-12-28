'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Input } from '@/components/ui/input';

import { Item, Load, Sheet } from '../types';
import { AttestationStatusBanner } from './attestation-status-banner';
import { StudentResultsTable } from './student-results-table';

interface Props {
  load: Load;
  sheets: Sheet[];
  students: Item[];
}

export const ResultsTable = ({ load, sheets, students }: Props) => {
  const t = useTranslations('private.lecturer-attestation');
  const [search, setSearch] = useState('');
  const searchTerm = search.trim().toLocaleLowerCase();
  const visibleStudents = students.filter(({ name }) => name.toLocaleLowerCase().includes(searchTerm));

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <AttestationStatusBanner sheets={sheets} />
      <div className="w-full sm:max-w-72">
        <Input
          aria-label={t('search')}
          placeholder={t('search')}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          size="small"
        />
      </div>
      <StudentResultsTable loadId={load.id} sheets={sheets} students={visibleStudents} />
    </div>
  );
};
