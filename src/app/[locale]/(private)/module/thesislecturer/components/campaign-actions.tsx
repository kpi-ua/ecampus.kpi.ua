'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { closeThesisCampaign, getThesisCampaignExport } from '@/actions/thesis.actions';
import { useThesisAction } from '@/components/thesis/hooks';
import { Button } from '@/components/ui/button';
import { Show } from '@/components/utils/show';
import { formatDate } from '@/lib/utils';
import { ThesisCampaign } from '@/types/models/thesis';

import { downloadThesisFile } from '../utils/download-thesis-file';
import { ConfirmDialog } from './confirm-dialog';

interface Props {
  campaign: ThesisCampaign;
  /** The coordinator of an active campaign. */
  canClose: boolean;
}

/** The coordinator's XLSX summary (FR-11), also of a closed campaign, and closing the campaign (FR-12). */
export const CampaignActions = ({ campaign, canClose }: Props) => {
  const t = useTranslations('private.thesislecturer.campaign');
  const { runAction, isPending } = useThesisAction();
  const [confirming, setConfirming] = useState(false);

  const handleExport = () =>
    runAction(
      () =>
        downloadThesisFile(
          () => getThesisCampaignExport(campaign.id),
          `dyplomni-roboty-${campaign.studyYear}-${campaign.id}-${formatDate(new Date())}.xlsx`,
        ),
      { key: 'export' },
    );

  const handleClose = async () => {
    if (await runAction(() => closeThesisCampaign(campaign.id), { key: 'close', success: t('closed') })) {
      setConfirming(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" size="small" loading={isPending('export')} onClick={handleExport}>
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
        loading={isPending('close')}
        onConfirm={handleClose}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
};
