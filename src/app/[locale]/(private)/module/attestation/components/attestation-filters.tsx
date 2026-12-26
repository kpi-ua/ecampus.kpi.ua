'use client';

import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRouter } from '@/i18n/routing';

import { Load } from '../types';

interface Props {
  semesters: [number, string][];
  semester: number;
  loads: Load[];
  loadId?: number;
}

export const AttestationFilters = ({ semesters, semester, loads, loadId }: Props) => {
  const t = useTranslations('private.lecturer-attestation');
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const navigate = (nextSemester: string, nextLoad?: string) => {
    const query = new URLSearchParams({ semester: nextSemester });
    if (nextLoad) {
      query.set('load', nextLoad);
    }
    startTransition(() => router.replace('/module/attestation?' + query, { scroll: false }));
  };

  const handleSemesterChange = (value: string) => {
    if (!pending && value !== String(semester)) {
      navigate(value);
    }
  };

  const handleLoadChange = (value: string) => {
    if (!pending && value !== String(loadId) && loads.some(({ id }) => String(id) === value)) {
      navigate(String(semester), value);
    }
  };

  return (
    <div className="grid w-full max-w-5xl gap-3 sm:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="grid gap-2">
        <Label htmlFor="attestation-semester" className="text-muted-foreground">
          {t('periods')}
        </Label>
        <Select value={String(semester)} onValueChange={handleSemesterChange} disabled={pending}>
          <SelectTrigger id="attestation-semester" className="h-9 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {semesters.map(([value, year]) => (
              <SelectItem key={value} value={String(value)}>
                {t('semester-option', { semester: value, year })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid min-w-0 gap-2">
        <Label htmlFor="attestation-load" className="text-muted-foreground">
          {t('discipline')}
        </Label>
        <Select
          value={loadId === undefined ? '' : String(loadId)}
          onValueChange={handleLoadChange}
          disabled={pending || !loads.length}
        >
          <SelectTrigger id="attestation-load" className="h-9 w-full">
            <SelectValue placeholder={t('empty')} />
          </SelectTrigger>
          <SelectContent>
            {loads.map(({ id, discipline, group, department }) => (
              <SelectItem key={id} value={String(id)}>
                {[discipline.name, group.name, department?.name].filter(Boolean).join(' · ')}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
