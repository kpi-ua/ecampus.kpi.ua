'use client';

import { XIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { retryK7FormRequest } from '@/actions/k7-form.actions';
import { Warning } from '@/app/images';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from '@/i18n/routing';
import { K7ReportRequest } from '@/types/models/k7-form';

import { DownloadPdfButton } from '../preview/components/download-pdf-button';

interface Props {
  generationEnabled: boolean;
  report?: K7ReportRequest;
  onClose: () => void;
}

export const K7ReportErrorDialog = ({ generationEnabled, report, onClose }: Props) => {
  const t = useTranslations('private.k-7.errorDialog');
  const tGeneration = useTranslations('private.k-7.generation');
  const tErrors = useTranslations('private.k-7.errors');
  const { toast } = useToast();
  const { errorToast } = useServerErrorToast();
  const router = useRouter();
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    if (!generationEnabled || !report || isRetrying) {
      return;
    }

    setIsRetrying(true);

    try {
      const result = await retryK7FormRequest(report.k7ReportRequestId);
      if (result.outcome === 'paused') {
        toast({ title: tGeneration('pausedTitle'), description: tGeneration('pausedDescription') });
      }
      if (result.outcome === 'throttled') {
        toast({
          variant: 'destructive',
          title: tErrors('throttledTitle'),
          description: result.message ?? tErrors('throttledDescription'),
        });
      }
      onClose();
      router.refresh();
    } catch {
      errorToast();
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <Dialog open={report !== undefined} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="w-[410px] max-w-[calc(100%-2rem)] gap-0 rounded-[12px] border-0 p-6"
        overlayClassName="bg-black/10"
        showCloseButton={false}
      >
        <DialogHeader className="gap-3">
          <div className="flex items-center justify-between gap-4">
            <DialogTitle className="flex items-center gap-2 text-left text-lg leading-lg font-semibold">
              <Warning className="size-5 shrink-0 text-status-danger-300" />
              {t('title')}
            </DialogTitle>
            <DialogClose className="shrink-0 text-neutral-500 transition-colors hover:text-neutral-900">
              <XIcon className="size-5" />
              <span className="sr-only">{t('close')}</span>
            </DialogClose>
          </div>
          <DialogDescription className="text-left text-base leading-base text-neutral-600">
            {/* The API sends a ready-to-read Ukrainian explanation; the generic text is the fallback. */}
            {report?.errorMessage || t('description')}
          </DialogDescription>
        </DialogHeader>

        {report?.s3StorageKey && (
          <div className="mt-4 flex items-center justify-between gap-3 text-sm text-neutral-600">
            {t('previousFile')}
            <DownloadPdfButton requestId={report.k7ReportRequestId} year={report.year} />
          </div>
        )}

        <DialogFooter className="mt-6 grid grid-cols-2 gap-3 sm:grid sm:grid-cols-2">
          <DialogClose asChild>
            <Button variant="secondary" size="medium" className="h-11 w-full rounded-md py-0">
              {t('close')}
            </Button>
          </DialogClose>
          <Button
            size="medium"
            className="h-11 w-full rounded-md py-0"
            loading={isRetrying}
            disabled={!generationEnabled}
            onClick={handleRetry}
          >
            {t('retry')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
