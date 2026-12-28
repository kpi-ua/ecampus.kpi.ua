'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations, useLocale } from 'next-intl';
import { useState } from 'react';

import {
  browseBravoEmployees,
  getBravoReview,
  getBravoSubdivisions,
  getBravoVkCheck,
  getBravoVkDictionary,
} from '@/actions/bravo-vk.actions';
import { Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { saveAsBlob } from '@/lib/save-as-blob';
import type { BravoVkCheck } from '@/types/models/bravo-vk';

import type { BravoVkDictionaryKey } from '../constants';
import { BravoEmployee } from './bravo-employee';
import { BravoMapping } from './bravo-mapping';
import { BravoRows } from './bravo-rows';
import { BravoVkDictionaryTable } from './bravo-vk-dictionary-table';
import { BravoVkEmployeeTable } from './bravo-vk-employee-table';

const Unavailable = () => {
  const t = useTranslations('private.bravo-vk');
  return <Paragraph role="alert">{t('unavailable')}</Paragraph>;
};

interface DictionaryProps {
  dictionary: BravoVkDictionaryKey;
  divisionId?: number;
  onDivision: (id: number) => void;
}

export const BravoDictionary = ({ dictionary, divisionId, onDivision }: DictionaryProps) => {
  const { data, isPending } = useQuery({
    queryKey: divisionId ? ['bravook', 'division', divisionId] : ['bravook', 'dictionary', dictionary],
    queryFn: () => getBravoVkDictionary(dictionary, divisionId),
    retry: false,
  });
  const subdivisions = useQuery({
    queryKey: ['bravook', 'subdivisions'],
    queryFn: () => getBravoSubdivisions(),
    enabled: !!divisionId,
    retry: false,
  });
  if (isPending) {
    return <Skeleton className="h-24" />;
  }
  if (!data) {
    return <Unavailable />;
  }
  return (
    <>
      <BravoRows rows={data.rows}>
        {(rows, offset) => (
          <BravoVkDictionaryTable
            data={{ ...data, rows }}
            offset={offset}
            onDivision={dictionary === 'divisions' && !divisionId ? onDivision : undefined}
          />
        )}
      </BravoRows>
      {divisionId &&
        data.rows.length > 0 &&
        (subdivisions.isPending ? (
          <Skeleton className="h-12" />
        ) : subdivisions.data ? (
          <BravoMapping
            id={divisionId}
            subdivisions={subdivisions.data}
            onSaved={subdivisions.refetch}
            onStaff={onDivision}
          />
        ) : (
          <Unavailable />
        ))}
    </>
  );
};

interface EmployeeProps {
  onEmployee: (id: number) => void;
}

export const BravoChecks = ({ check, onEmployee }: EmployeeProps & { check: BravoVkCheck }) => {
  const locale = useLocale();
  const t = useTranslations('private.bravo-vk');
  const { errorToast } = useServerErrorToast();
  const [exporting, setExporting] = useState(false);
  const { data, isPending } = useQuery({
    queryKey: ['bravook', 'checks', check],
    queryFn: () => getBravoVkCheck(check),
    retry: false,
    gcTime: 0,
  });
  const handleExport = async () => {
    setExporting(true);
    try {
      const response = await fetch(`/api/bravo-vk/export/${locale}/${check}`);
      if (!response.ok) {
        throw new Error('Export failed');
      }
      await saveAsBlob(response, `bravo-vk-${check}.csv`);
    } catch {
      errorToast();
    } finally {
      setExporting(false);
    }
  };
  if (isPending) {
    return <Skeleton className="h-24" />;
  }
  if (!data) {
    return <Unavailable />;
  }
  return (
    <>
      {data.length > 0 && (
        <Button variant="secondary" loading={exporting} onClick={handleExport}>
          {t('export')}
        </Button>
      )}
      <BravoRows rows={data}>{(rows) => <BravoVkEmployeeTable employees={rows} onEmployee={onEmployee} />}</BravoRows>
    </>
  );
};

const letters = ['all', ...'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ'];

export const BravoPersonnel = ({ divisionId, onEmployee }: EmployeeProps & { divisionId?: number }) => {
  const t = useTranslations('private.bravo-vk');
  const [filter, setFilter] = useState('');
  const [letter, setLetter] = useState('all');
  const { data, isPending } = useQuery({
    queryKey: ['bravook', 'employees', divisionId],
    queryFn: () => browseBravoEmployees(divisionId),
    retry: false,
    gcTime: 0,
  });
  if (isPending) {
    return <Skeleton className="h-24" />;
  }
  if (!data) {
    return <Unavailable />;
  }
  const query = filter.trim().toLowerCase();
  const matches = data.filter(
    (e) =>
      (letter === 'all' || e.lastName.toUpperCase().startsWith(letter)) &&
      [e.lastName, e.firstName, e.middleName].join(' ').toLowerCase().includes(query),
  );
  return (
    <Tabs value={letter} onValueChange={setLetter}>
      <TabsList size="small" className="flex-wrap justify-start" aria-label={t('alphabet')}>
        {letters.map((value) => (
          <TabsTrigger key={value} value={value}>
            {value === 'all' ? t('all') : value}
          </TabsTrigger>
        ))}
      </TabsList>
      {letters.map((value) => (
        <TabsContent key={value} value={value}>
          <Input
            aria-label={t('search')}
            placeholder={t('search')}
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
          <BravoRows key={query} rows={matches}>
            {(rows) => <BravoVkEmployeeTable employees={rows} onEmployee={onEmployee} />}
          </BravoRows>
        </TabsContent>
      ))}
    </Tabs>
  );
};

interface ReviewProps {
  id: number;
  onDivision: (id: number) => void;
}

export const BravoReviewPanel = ({ id, onDivision }: ReviewProps) => {
  const { data, isPending, refetch } = useQuery({
    queryKey: ['bravook', 'employee', id],
    queryFn: () => getBravoReview(id),
    retry: false,
    gcTime: 0,
  });
  if (isPending) {
    return <Skeleton className="h-24" />;
  }
  if (!data) {
    return <Unavailable />;
  }
  return <BravoEmployee review={data} onSaved={refetch} onDivision={onDivision} />;
};
