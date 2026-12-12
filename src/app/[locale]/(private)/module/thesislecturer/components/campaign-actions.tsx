'use client';

import saveAs from 'file-saver';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { closeThesisCampaign, getThesisCampaignExport } from '@/actions/thesis.actions';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Show } from '@/components/utils/show';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { ThesisCampaign } from '@/types/models/thesis';

interface Props {
  campaign: ThesisCampaign;
  /** The coordinator of an active campaign. */
  canClose: boolean;
}

/** The coordinator's XLSX summary (FR-11), also of a closed campaign, and closing the campaign (FR-12). */
export const CampaignActions = ({ campaign, canClose }: Props) => {
  const t = useTranslations('private.thesislecturer.campaign');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [exporting, setExporting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [closing, setClosing] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const file = await getThesisCampaignExport(campaign.id);
      saveAs(file, `dyplomni-roboty-${campaign.studyYear}-${campaign.id}-${formatDate(new Date())}.xlsx`);
    } catch {
      errorToast();
    } finally {
      setExporting(false);
    }
  };

  const handleClose = async () => {
    setClosing(true);
    try {
      const result = await closeThesisCampaign(campaign.id);
      if (result.ok) {
        toast({ title: t('closed') });
        setConfirming(false);
      } else {
        toast({ title: tErrors(result.code, { count: result.count ?? 0 }), variant: 'destructive' });
      }
    } catch {
      errorToast();
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" size="small" loading={exporting} onClick={handleExport}>
        {t('export')}
      </Button>
      <Show when={canClose}>
        <Button variant="tertiary" size="small" onClick={() => setConfirming(true)}>
          {t('close')}
        </Button>
      </Show>
      <AlertDialog open={confirming} onOpenChange={(open) => !closing && setConfirming(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('close-title')}</AlertDialogTitle>
            <AlertDialogDescription>{t('close-description')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="justify-end gap-2 sm:space-x-0">
            <Button variant="secondary" disabled={closing} onClick={() => setConfirming(false)}>
              {t('cancel')}
            </Button>
            <Button loading={closing} onClick={handleClose}>
              {t('confirm-close')}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
