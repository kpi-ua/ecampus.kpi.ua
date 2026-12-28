import { getTranslations } from 'next-intl/server';

import { getThesisMarks } from '@/actions/thesis.actions';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ThesisCampaign, ThesisWorkSummary } from '@/types/models/thesis';

import { AttentionList } from './attention-list';

interface Props {
  campaign: ThesisCampaign;
  works: ThesisWorkSummary[];
}

/** Loads the marks apart from the page: without them the list of works still opens. */
export const AttentionSection = async ({ campaign, works }: Props) => {
  const marks = await getThesisMarks(campaign.id).catch(() => null);

  if (!marks) {
    const t = await getTranslations('private.thesislecturer.attention');
    return (
      <Alert>
        <AlertDescription>{t('unavailable')}</AlertDescription>
      </Alert>
    );
  }

  return <AttentionList campaignId={campaign.id} works={works} items={campaign.items} marks={marks} />;
};
