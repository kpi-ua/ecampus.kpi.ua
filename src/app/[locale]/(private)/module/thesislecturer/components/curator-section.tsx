import { useTranslations } from 'next-intl';

import { getCampaignDescriptionValues } from '@/components/thesis/utils/get-campaign-description-values';
import { Description, Heading4, Paragraph } from '@/components/typography';
import { Card } from '@/components/ui/card';
import { ThesisCuratedCampaign } from '@/types/models/thesis';

import { WorkSummaryTable } from './work-summary-table';

interface Props {
  campaigns: ThesisCuratedCampaign[];
}

/** «Мої групи» (FR-24): the thesis students of the groups the user curates; view only. */
export const CuratorSection = ({ campaigns }: Props) => {
  const t = useTranslations('private.thesislecturer.curator');
  const tLevel = useTranslations('private.thesislecturer.level');

  return (
    <>
      {campaigns.length === 0 && (
        <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
          <Paragraph className="my-0 text-sm text-neutral-600">{t('empty')}</Paragraph>
        </Card>
      )}
      {campaigns.map(({ campaign, works }) => (
        <Card key={campaign.id} className="mb-6 rounded-2xl bg-white p-4 shadow-sm sm:p-6">
          <Heading4 className="mt-0 mb-1">{t('title')}</Heading4>
          <Description className="mt-0 mb-4">
            {t('subtitle', { ...getCampaignDescriptionValues(campaign, tLevel), count: works.length })}
          </Description>
          <WorkSummaryTable campaign={campaign} works={works} withSupervisor />
        </Card>
      ))}
    </>
  );
};
