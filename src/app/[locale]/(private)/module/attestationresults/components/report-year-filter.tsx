'use client';

import { useTranslations } from 'next-intl';

import { useReportFilters } from '@/app/[locale]/(private)/module/attestationresults/hooks';
import { CuratorOption } from '@/app/[locale]/(private)/module/curatorlecturer/types';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Props {
  years: CuratorOption[];
  yearId: number;
}

export const ReportYearFilter = ({ years, yearId }: Props) => {
  const t = useTranslations('private.attestation-reports');
  const { filters, updateFilters } = useReportFilters();

  return (
    <div className="flex min-w-0 items-center gap-3">
      <Label className="shrink-0" htmlFor="yearId">
        {t('yearId')}
      </Label>
      <Select
        value={String(filters.yearId ?? yearId)}
        onValueChange={(value) => updateFilters({ yearId: Number(value) })}
      >
        <SelectTrigger id="yearId" variant="small" className="min-w-0 gap-2 bg-white text-left">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {years.map((item) => (
            <SelectItem key={item.id} value={String(item.id)}>
              {item.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
