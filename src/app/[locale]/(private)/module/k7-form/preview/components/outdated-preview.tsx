'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { retryK7FormRequest } from '@/actions/k7-form.actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from '@/i18n/routing';

import { DownloadPdfButton } from './download-pdf-button';

interface Props {
  requestId: string;
  backHref: string;
  generationEnabled: boolean;
  /** The academic year of the report file, or undefined when there is no known file to download. */
  fileYear?: number;
  /** The request was not found in the lists, so it may have a file that a new generation drops. */
  isFileUnknown: boolean;
}

export const OutdatedPreview = ({ requestId, backHref, generationEnabled, fileYear, isFileUnknown }: Props) => {
  const t = useTranslations('private.k-7');
  const { toast } = useToast();
  const { errorToast } = useServerErrorToast();
  const router = useRouter();
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isPaused, setIsPaused] = useState(!generationEnabled);

  const handleRegenerate = async () => {
    setIsRegenerating(true);

    try {
      const result = await retryK7FormRequest(requestId);
      if (result.outcome === 'paused') {
        setIsPaused(true);
        return;
      }
      if (result.outcome === 'throttled') {
        toast({
          variant: 'destructive',
          title: t('errors.throttledTitle'),
          description: result.message ?? t('errors.throttledDescription'),
        });
        return;
      }
      toast({ title: t('generation.queuedTitle'), description: t('generation.queuedDescription') });
      router.push(backHref);
    } catch {
      errorToast();
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <Alert>
      <AlertTitle>{t('preview.outdatedTitle')}</AlertTitle>
      <AlertDescription>
        {t(isPaused ? 'preview.outdatedPausedDescription' : 'preview.outdatedDescription')}
        {!isPaused && fileYear !== undefined && ` ${t('preview.outdatedFileWarning')}`}
        {!isPaused && isFileUnknown && ` ${t('preview.outdatedUnknownFileWarning')}`}
      </AlertDescription>
      <div className="mt-4 flex flex-wrap gap-3 empty:hidden">
        {fileYear !== undefined && <DownloadPdfButton requestId={requestId} year={fileYear} />}
        {!isPaused && (
          <Button
            variant="secondary"
            size="small"
            className="h-8 px-3 py-0 text-xs leading-xs"
            loading={isRegenerating}
            onClick={handleRegenerate}
          >
            {t('preview.regenerate')}
          </Button>
        )}
      </div>
    </Alert>
  );
};
