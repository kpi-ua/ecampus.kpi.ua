'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link } from '@/i18n/routing';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import { parseAsId } from '@/lib/search-params';
import type { BravoVkDictionary, BravoVkEmployee } from '@/types/models/bravo-vk';

import { BRAVO_VK_PATH } from '../routes';
import { BravoVkEmployeeTable } from './bravo-vk-employee-table';

interface Props {
  divisions: BravoVkDictionary | null;
  employees: BravoVkEmployee[] | null;
}

export const BravoDirectory = ({ divisions, employees }: Props) => {
  const t = useTranslations('private.bravo-vk');
  const [filter, setFilter] = useState('');
  const [letter, setLetter] = useState('');
  const [page, setPage] = useState(0);
  const query = filter.trim().toLowerCase();
  const matches = employees?.filter(
    (e) =>
      e.lastName.toUpperCase().startsWith(letter) &&
      [e.lastName, e.firstName, e.middleName].join(' ').toLowerCase().includes(query),
  );
  const units = divisions?.rows
    .map((row) => ({
      id: parseAsId.parse(String(row[divisions.columns.indexOf('divisionId')])),
      name: String(row[divisions.columns.indexOf('divisionName')] ?? ''),
    }))
    .filter((unit) => unit.id && unit.name.toLowerCase().includes(query));
  const total = matches?.length ?? units?.length ?? 0;
  const start = page * PAGE_SIZE_DEFAULT;
  const end = start + PAGE_SIZE_DEFAULT;
  const selectLetter = (value: string) => {
    setLetter(value);
    setPage(0);
  };

  return (
    <>
      {employees && (
        <div className="flex flex-wrap gap-2">
          {['', ...'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ'].map((value) => (
            <button
              key={value}
              type="button"
              className="text-basic-blue aria-pressed:font-bold aria-pressed:text-amber-700"
              aria-pressed={letter === value}
              onClick={() => selectLetter(value)}
            >
              {value || t('all')}
            </button>
          ))}
        </div>
      )}
      <Input
        aria-label={t('search')}
        placeholder={t('search')}
        value={filter}
        onChange={(event) => {
          setFilter(event.target.value);
          setPage(0);
        }}
      />
      {matches && <BravoVkEmployeeTable employees={matches.slice(start, end)} />}
      {units && (
        <ul className="divide-y">
          {units.slice(start, end).map((unit) => (
            <li key={unit.id} className="py-2">
              <Link prefetch={false} className="underline" href={`${BRAVO_VK_PATH}/employees/divisions/${unit.id}`}>
                {unit.name} ({unit.id})
              </Link>
            </li>
          ))}
          {!units.length && <li>{t('emptyDictionary')}</li>}
        </ul>
      )}
      {total > PAGE_SIZE_DEFAULT && (
        <div className="flex items-center gap-3">
          <Button variant="secondary" disabled={!page} onClick={() => setPage(page - 1)}>
            {t('previous')}
          </Button>
          {start + 1}–{Math.min(end, total)} / {total}
          <Button variant="secondary" disabled={end >= total} onClick={() => setPage(page + 1)}>
            {t('next')}
          </Button>
        </div>
      )}
    </>
  );
};
