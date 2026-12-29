'use client';

import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';

import { mapBravoDivision } from '@/actions/bravo-vk.actions';
import { Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { Link } from '@/i18n/routing';
import type { BravoSubdivision } from '@/types/models/bravo-vk';

import { getDivisionStaffPath } from '../constants';

interface Props {
  onSaved: () => Promise<unknown>;
  id: number;
  subdivisions: BravoSubdivision[];
}

export const BravoMapping = ({ onSaved, id, subdivisions }: Props) => {
  const t = useTranslations('private.bravo-vk');

  const { errorToast } = useServerErrorToast();
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState('');
  const mapped = subdivisions.filter((row) => row.divisionId === id);
  const options = Array.from(new Map(subdivisions.map((row) => [row.id, row])).values());
  const handleSave = () => {
    if (!window.confirm(t('confirm'))) {
      return;
    }
    startTransition(async () => {
      try {
        await mapBravoDivision(id, Number(selected));
        await onSaved();
      } catch {
        errorToast();
      }
    });
  };
  return (
    <>
      <Link prefetch={false} className="text-basic-blue underline underline-offset-2" href={getDivisionStaffPath(id)}>
        {t('personnel')}
      </Link>
      {mapped.length ? (
        <Paragraph>
          {t('campusDivision')} · {mapped.map((row) => row.name).join(', ')}
        </Paragraph>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Select value={selected} onValueChange={setSelected}>
            <SelectTrigger className="max-w-lg">
              <SelectValue placeholder={t('campusDivision')} />
            </SelectTrigger>
            <SelectContent>
              {options.map((row) => (
                <SelectItem key={row.id} value={String(row.id)}>
                  {row.name} ({row.id})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button loading={pending} disabled={!selected} onClick={handleSave}>
            {t('link')}
          </Button>
        </div>
      )}
    </>
  );
};
