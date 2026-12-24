'use client';

import { useTranslations } from 'next-intl';

import { useReportFilters } from '@/app/[locale]/(private)/module/attestationresults/hooks';

export const ReportSemesterFilter = () => {
  const t = useTranslations('private.attestation-reports');
  const { filters, updateFilters } = useReportFilters();

  return (
    <div role="group" aria-labelledby="report-semester" className="flex items-center gap-3">
      <span id="report-semester" className="text-sm font-medium">
        {t('semester')}
      </span>
      <div className="inline-flex rounded-md border border-neutral-400 p-[3px]">
        {[
          { id: 1, label: t('first-semester') },
          { id: 2, label: t('second-semester') },
        ].map(({ id, label }) => (
          <label key={id} className="cursor-pointer">
            <input
              className="peer sr-only"
              type="radio"
              name="report-semester"
              checked={filters.semester === id}
              onChange={() => updateFilters({ semester: id })}
            />
            <span className="block rounded-sm px-3 py-1 text-sm text-neutral-700 peer-checked:bg-basic-blue peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
              {label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
};
