'use client';

import { useTranslations } from 'next-intl';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function AttestationSemesterSelect({
  semester,
  disabled,
  onChange,
}: {
  semester: number | null;
  disabled: boolean;
  onChange: (value: number | null) => void;
}) {
  const t = useTranslations('private.deans-office');
  const handleValueChange = (value: string) => onChange(value === '0' ? null : Number(value));
  return (
    <Select value={String(semester ?? 0)} disabled={disabled} onValueChange={handleValueChange}>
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
