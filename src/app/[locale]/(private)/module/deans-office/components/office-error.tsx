'use client';

import { TriangleAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

import { INTL_NAMESPACE } from '../constants';

export function OfficeError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const t = useTranslations(INTL_NAMESPACE);
  return (
    <Alert variant="destructive" className="col-span-full flex w-full items-center gap-3 rounded-md px-4 py-3">
      <TriangleAlert className="static! size-5 shrink-0" />
      <AlertDescription className="min-w-0 flex-1 translate-y-0! pl-0!">{message}</AlertDescription>
      {onRetry && (
        <Button size="small" variant="secondary" className="bg-white" onClick={onRetry}>
          {t('retry')}
        </Button>
      )}
    </Alert>
  );
}
