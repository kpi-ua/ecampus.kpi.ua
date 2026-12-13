'use client';

import saveAs from 'file-saver';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { closeThesisCampaign, getThesisCampaignExport } from '@/actions/thesis.actions';
import { Button } from '@/components/ui/button';
import { Show } from '@/components/utils/show';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { formatDate } from '@/lib/utils';
import { ThesisCampaign } from '@/types/models/thesis';

import { useThesisAction } from '../hooks';
import { ConfirmDialog } from './confirm-dialog';

interface Props {
  campaign: ThesisCampaign;
  /** The coordinator of an active campaign. */
  canClose: boolean;
}

/** The coordinator's XLSX summary (FR-11), also of a closed campaign, and closing the campaign (FR-12). */
export const CampaignActions = ({ campaign, canClose }: Props) => {
  const t = useTranslations('private.thesislecturer.campaign');
  const { errorToast } = useServerErrorToast();
  const { run, pending } = useThesisAction();
  const [exporting, setExporting] = useState(false);
  const [confirming, setConfirming] = useState(false);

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
    if (await run(() => closeThesisCampaign(campaign.id), { success: t('closed') })) {
      setConfirming(false);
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
      <ConfirmDialog
        open={confirming}
        title={t('close-title')}
        description={t('close-description')}
        confirm={t('confirm-close')}
        loading={pending}
        onConfirm={handleClose}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
};
