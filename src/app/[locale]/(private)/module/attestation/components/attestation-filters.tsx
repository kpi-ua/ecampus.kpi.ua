'use client';

import { useTranslations } from 'next-intl';
import { useQueryStates } from 'nuqs';
import { useTransition } from 'react';

import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { lecturerAttestationSearchParams } from '../search-params';
import { Load } from '../types';

interface Props {
  semesters: [number, string][];
  semester: number;
  loads: Load[];
  loadId?: number;
}

export const AttestationFilters = ({ semesters, semester, loads, loadId }: Props) => {
  const t = useTranslations('private.lecturer-attestation');
  const [pending, startTransition] = useTransition();
  const [, setFilters] = useQueryStates(lecturerAttestationSearchParams, {
    shallow: false,
    history: 'replace',
    scroll: false,
    startTransition,
  });

  const handleFilterChange = (filter: 'semester' | 'load', value: string) => {
    const currentValue = filter === 'semester' ? semester : loadId;
    if (pending || value === String(currentValue)) {
      return;
    }

    if (filter === 'semester') {
      const selectedSemester = lecturerAttestationSearchParams.semester.parse(value);
      if (selectedSemester !== null) {
        void setFilters({ semester: selectedSemester, load: null });
      }
    } else if (loads.some(({ id }) => String(id) === value)) {
      void setFilters({ load: value });
    }
  };

  return (
    <div className="grid w-full max-w-5xl gap-3 sm:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="grid gap-2">
        <Label htmlFor="attestation-semester" className="text-muted-foreground">
          {t('periods')}
        </Label>
        <Select
          value={String(semester)}
          onValueChange={(value) => handleFilterChange('semester', value)}
          disabled={pending}
        >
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
          onValueChange={(value) => handleFilterChange('load', value)}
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
