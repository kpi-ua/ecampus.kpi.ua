'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { getBravoVkDictionary } from '@/actions/bravo-vk.actions';
import { Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { parseAsId } from '@/lib/search-params';

import { BravoRows } from './bravo-rows';

interface Props {
  onDivision: (id: number) => void;
}

export const BravoDirectory = ({ onDivision }: Props) => {
  const t = useTranslations('private.bravo-vk');
  const [filter, setFilter] = useState('');
  const { data, isPending } = useQuery({
    queryKey: ['bravook', 'dictionary', 'divisions'],
    queryFn: () => getBravoVkDictionary('divisions'),
    retry: false,
  });
  if (isPending) {
    return <Skeleton className="h-24" />;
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
      <BravoRows key={query} rows={units}>
        {(rows) => (
          <ul className="divide-y">
            {rows.map((unit) => (
              <li key={unit.id}>
                <Button variant="tertiary" className="text-left whitespace-normal" onClick={() => onDivision(unit.id)}>
                  {unit.name} ({unit.id})
                </Button>
              </li>
            ))}
            {!rows.length && <li>{t('emptyDictionary')}</li>}
          </ul>
        )}
      </BravoRows>
    </>
  );
};
