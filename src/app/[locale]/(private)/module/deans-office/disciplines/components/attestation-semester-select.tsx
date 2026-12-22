'use client';

import { useTranslations } from 'next-intl';
import { useOptimistic, useTransition } from 'react';

import { setDeansOfficeAttestationSemester } from '@/actions/deans-office.actions';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';

interface Props {
  id: number;
  semester: number | null;
}

export function AttestationSemesterSelect({ id, semester }: Props) {
  const t = useTranslations('private.deans-office');
  const { errorToast } = useServerErrorToast();
  const [isPending, startTransition] = useTransition();
  const [selection, setSelection] = useOptimistic(String(semester ?? 0));

  const handleValueChange = (value: string) => {
    startTransition(async () => {
      setSelection(value);
      try {
        await setDeansOfficeAttestationSemester(id, value === '0' ? null : Number(value));
      } catch {
        errorToast();
      }
    });
  };

  return (
    <Select value={selection} disabled={isPending} onValueChange={handleValueChange}>
      <SelectTrigger variant="small" aria-label={t('attestationSemester')}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="unset" disabled>
          {t('unset')}
        </SelectItem>
        <SelectItem value="1">{t('firstSemester')}</SelectItem>
        <SelectItem value="2">{t('secondSemester')}</SelectItem>
        <SelectItem value="3">{t('bothSemesters')}</SelectItem>
        <SelectItem value="0">{t('none')}</SelectItem>
      </SelectContent>
    </Select>
  );
}
