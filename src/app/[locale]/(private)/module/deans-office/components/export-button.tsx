'use client';

import { useMutation } from '@tanstack/react-query';
import { useLocale } from 'next-intl';

import { Button } from '@/components/ui/button';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';

import { exportReport } from '../utils/export-report';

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
  const { errorToast } = useServerErrorToast();
  const exportMutation = useMutation({
    mutationFn: () => exportReport(kind, locale, query),
    onError: () => errorToast(),
  });

  const handleExport = () => exportMutation.mutate();

  return (
    <Button type="button" variant="secondary" loading={exportMutation.isPending} onClick={handleExport}>
      {label}
    </Button>
  );
}
