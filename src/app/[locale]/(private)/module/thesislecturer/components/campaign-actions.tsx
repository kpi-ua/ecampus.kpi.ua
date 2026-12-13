'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { closeThesisCampaign, getThesisCampaignExport } from '@/actions/thesis.actions';
import { Button } from '@/components/ui/button';
import { Show } from '@/components/utils/show';
import { formatDate } from '@/lib/utils';
import { ThesisCampaign } from '@/types/models/thesis';

import { useThesisAction } from '../hooks';
import { saveThesisFile } from '../utils/save-thesis-file';
import { ConfirmDialog } from './confirm-dialog';

interface Props {
  campaign: ThesisCampaign;
  /** The coordinator of an active campaign. */
  canClose: boolean;
}

/** The coordinator's XLSX summary (FR-11), also of a closed campaign, and closing the campaign (FR-12). */
export const CampaignActions = ({ campaign, canClose }: Props) => {
  const t = useTranslations('private.thesislecturer.campaign');
  const { run, pendingKey } = useThesisAction();
  const [confirming, setConfirming] = useState(false);

  const handleExport = () =>
    run(
      async () => {
        const result = await getThesisCampaignExport(campaign.id);
        if (result.ok) {
          saveThesisFile(result, `dyplomni-roboty-${campaign.studyYear}-${campaign.id}-${formatDate(new Date())}.xlsx`);
        }
        return result;
      },
      { key: 'export' },
    );

  const handleClose = async () => {
    if (await run(() => closeThesisCampaign(campaign.id), { key: 'close', success: t('closed') })) {
      setConfirming(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" size="small" loading={pendingKey === 'export'} onClick={handleExport}>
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
        loading={pendingKey === 'close'}
        onConfirm={handleClose}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
};
