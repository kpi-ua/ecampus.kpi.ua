'use client';

import { useMutation } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';

import { type DeputyDeanExportQuery } from '../types';
import { exportReport } from '../utils/export-report';

interface Props {
  query: DeputyDeanExportQuery;
  disabled: boolean;
}

export const DeputyDeanExport = ({ query, disabled }: Props) => {
  const t = useTranslations('private.dean-deputy');
  const locale = useLocale();
  const { errorToast } = useServerErrorToast();
  const exportMutation = useMutation({ mutationFn: () => exportReport(query, locale), onError: () => errorToast() });
  const handleExport = () => exportMutation.mutate();

  return (
    <Button
      variant="secondary"
      size="small"
      className="ml-auto"
      disabled={disabled}
      loading={exportMutation.isPending}
      onClick={handleExport}
    >
      <Download />
      {t('export')}
    </Button>
  );
};
