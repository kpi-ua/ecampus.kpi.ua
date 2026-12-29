'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import {
  browseBravoEmployees,
  getBravoReview,
  getBravoSubdivisions,
  getBravoVkCheck,
  getBravoVkDictionary,
} from '@/actions/bravo-vk.actions';
import { LoadingScreen } from '@/components/loading-screen';
import { Paragraph } from '@/components/typography';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRouter } from '@/i18n/routing';
import { BravoVkCheck } from '@/types/models/bravo-vk';

import { BRAVO_VK_PATH, letters, type BravoVkDictionaryKey } from '../constants';
import { BravoEmployee } from './bravo-employee';
import { BravoMapping } from './bravo-mapping';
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
    return <LoadingScreen className="h-24" />;
  }
  if (!data) {
    return <Unavailable />;
  }
  return (
    <>
      <BravoVkDictionaryTable
        data={data}
        onDivision={dictionary === 'divisions' && !divisionId ? onDivision : undefined}
      />
      {divisionId &&
        data.rows.length > 0 &&
        (subdivisions.isPending ? (
          <LoadingScreen className="h-12" />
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
  const { data, isPending } = useQuery({
    queryKey: ['bravook', 'checks', check],
    queryFn: () => getBravoVkCheck(check),
    retry: false,
    gcTime: 0,
  });
  if (isPending) {
    return <LoadingScreen className="h-24" />;
  }
  if (!data) {
    return <Unavailable />;
  }
  return (
    <BravoVkEmployeeTable
      employees={data}
      onEmployee={onEmployee}
      highlightInvalid={check === BravoVkCheck.InvalidNameCharacters}
    />
  );
};

export const BravoPersonnel = ({
  divisionId,
  letter = 'all',
  onEmployee,
}: EmployeeProps & { divisionId?: number; letter?: string }) => {
  const t = useTranslations('private.bravo-vk');
  const [filter, setFilter] = useState('');
  const router = useRouter();
  const handleLetterChange = (value: string) => {
    const base = divisionId
      ? `${BRAVO_VK_PATH}/personnel/divisions/${divisionId}`
      : `${BRAVO_VK_PATH}/personnel/alphabet`;
    router.push(value === 'all' ? base : `${base}/${value}`);
  };
  const { data, isPending } = useQuery({
    queryKey: ['bravook', 'employees', divisionId],
    queryFn: () => browseBravoEmployees(divisionId),
    retry: false,
    gcTime: 0,
  });
  if (isPending) {
    return <LoadingScreen className="h-24" />;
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
    <Tabs value={letter} activationMode="manual" onValueChange={handleLetterChange}>
      <TabsList size="small" className="flex-wrap justify-start" aria-label={t('alphabet')}>
        {letters.map((value) => (
          <TabsTrigger key={value} value={value}>
            {value === 'all' ? t('all') : value}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={letter}>
        <Input
          aria-label={t('search')}
          placeholder={t('search')}
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        />
        <BravoVkEmployeeTable employees={matches} onEmployee={onEmployee} />
      </TabsContent>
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
    return <LoadingScreen className="h-24" />;
  }
  if (!data) {
    return <Unavailable />;
  }
  return <BravoEmployee review={data} onSaved={refetch} onDivision={onDivision} />;
};
