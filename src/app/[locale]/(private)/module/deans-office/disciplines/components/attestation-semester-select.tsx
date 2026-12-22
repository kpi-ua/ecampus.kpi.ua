'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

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
  const { mutate, isPending, variables } = useMutation({
    mutationFn: (value: string) => setDeansOfficeAttestationSemester(id, value === '0' ? null : Number(value)),
    onError: () => errorToast(),
  });
  const handleValueChange = (value: string) => mutate(value);
  return (
    <Select
      value={isPending ? variables : String(semester ?? 0)}
      disabled={isPending}
      onValueChange={handleValueChange}
    >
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
