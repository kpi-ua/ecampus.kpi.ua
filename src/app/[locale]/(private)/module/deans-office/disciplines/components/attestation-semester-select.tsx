'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { setDeansOfficeAttestationSemester } from '@/actions/deans-office.actions';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';

export function AttestationSemesterSelect({ id, semester }: { id: number; semester: number | null }) {
  const t = useTranslations('private.deans-office');
  const { errorToast } = useServerErrorToast();
  const semesterChange = useMutation({
    mutationFn: (value: string) => setDeansOfficeAttestationSemester(id, value === '0' ? null : Number(value)),
    onError: () => errorToast(),
  });
  const handleSemesterChange = (value: string) => semesterChange.mutate(value);
  return (
    <Select
      value={semester === null ? 'unset' : String(semester)}
      disabled={semesterChange.isPending}
      onValueChange={handleSemesterChange}
    >
      <SelectTrigger aria-label={t('attestationSemester')}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="unset" disabled>
          {t('chooseHalfYear')}
        </SelectItem>
        <SelectItem value="1">{t('firstSemester')}</SelectItem>
        <SelectItem value="2">{t('secondSemester')}</SelectItem>
        <SelectItem value="3">{t('bothSemesters')}</SelectItem>
        <SelectItem value="0">{t('none')}</SelectItem>
      </SelectContent>
    </Select>
  );
}
