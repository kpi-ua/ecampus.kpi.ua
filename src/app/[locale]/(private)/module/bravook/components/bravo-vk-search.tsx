'use client';

import { useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';

import { searchBravoVkEmployees } from '@/actions/bravo-vk.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { type BravoVkEmployee } from '@/types/models/bravo-vk';

import { BravoVkEmployeeTable } from './bravo-vk-employee-table';

interface Props {
  onEmployee: (id: number) => void;
}

export const BravoVkSearch = ({ onEmployee }: Props) => {
  const t = useTranslations('private.bravo-vk');
  const { errorToast } = useServerErrorToast();
  const [name, setName] = useState('');
  const [employees, setEmployees] = useState<BravoVkEmployee[]>();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setEmployees(undefined);
    try {
      setEmployees(await searchBravoVkEmployees(name));
    } catch {
      errorToast();
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
        <div className="grid gap-2">
          <Label htmlFor="bravo-vk-name">{t('employeeName')}</Label>
          <Input
            id="bravo-vk-name"
            value={name}
            maxLength={100}
            onChange={(event) => setName(event.target.value)}
            disabled={loading}
          />
        </div>
        <Button type="submit" loading={loading} disabled={name.trim().length < 2}>
          {t('search')}
        </Button>
      </form>
      {employees && <BravoVkEmployeeTable onEmployee={onEmployee} employees={employees} />}
    </>
  );
};
