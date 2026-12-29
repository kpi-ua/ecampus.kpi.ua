'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { getBravoVkDictionary } from '@/actions/bravo-vk.actions';
import { LoadingScreen } from '@/components/loading-screen';
import { Paragraph } from '@/components/typography';
import { Input } from '@/components/ui/input';
import { Link } from '@/i18n/routing';
import { parseAsId } from '@/lib/search-params';

import { getDivisionStaffPath } from '../constants';

export const BravoDirectory = () => {
  const t = useTranslations('private.bravo-vk');
  const [filter, setFilter] = useState('');
  const { data, isPending } = useQuery({
    queryKey: ['bravook', 'dictionary', 'divisions'],
    queryFn: () => getBravoVkDictionary('divisions'),
    retry: false,
  });
  if (isPending) {
    return <LoadingScreen className="h-24" />;
  }
  if (!data) {
    return <Paragraph role="alert">{t('unavailable')}</Paragraph>;
  }
  const idIndex = data.columns.indexOf('divisionId');
  const nameIndex = data.columns.indexOf('divisionName');
  const query = filter.trim().toLowerCase();
  const units = data.rows.flatMap((row) => {
    const id = parseAsId.parse(String(row[idIndex]));
    const name = String(row[nameIndex] ?? '');
    return id && name.toLowerCase().includes(query) ? [{ id, name }] : [];
  });
  return (
    <>
      <Input
        aria-label={t('search')}
        placeholder={t('search')}
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
      />
      <ul className="divide-y">
        {units.map((unit) => (
          <li key={unit.id}>
            <Link
              prefetch={false}
              className="text-basic-blue underline underline-offset-2"
              href={getDivisionStaffPath(unit.id)}
            >
              {unit.name} ({unit.id})
            </Link>
          </li>
        ))}
        {!units.length && <li>{t('emptyDictionary')}</li>}
      </ul>
    </>
  );
};
