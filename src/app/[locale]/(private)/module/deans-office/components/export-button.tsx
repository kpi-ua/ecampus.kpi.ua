'use client';

import { useMutation } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';

import { INTL_NAMESPACE } from '../constants';
import { exportReport } from '../utils/export-report';
import { OfficeError } from './office-error';

export function ExportButton({
  kind,
  query,
  label,
}: {
  kind: 'roster' | 'groups' | 'reports';
  query?: Record<string, number | null>;
  label: string;
}) {
  const locale = useLocale();
  const t = useTranslations(INTL_NAMESPACE);
  const exportMutation = useMutation({
    mutationFn: () => exportReport(kind, locale, query),
  });

  const handleExport = () => exportMutation.mutate();

  return (
    <>
      <Button
        className="col-start-3"
        type="button"
        size="small"
        variant="secondary"
        loading={exportMutation.isPending}
        onClick={handleExport}
      >
        <Download />
        {label}
      </Button>
      {exportMutation.isError && <OfficeError message={t('exportError')} onRetry={handleExport} />}
    </>
  );
}
