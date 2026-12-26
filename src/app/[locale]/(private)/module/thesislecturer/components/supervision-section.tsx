import { useTranslations } from 'next-intl';

import { getCampaignDescriptionValues } from '@/components/thesis/utils/get-campaign-description-values';
import { Description, Heading4, Paragraph } from '@/components/typography';
import { Card } from '@/components/ui/card';
import { ThesisSupervisedCampaign } from '@/types/models/thesis';

import { ApplicationsList } from './applications-list';
import { WorkSummaryTable } from './work-summary-table';

interface Props {
  supervision: ThesisSupervisedCampaign[];
}

/** «Мої дипломники»: the user's students in each campaign where they supervise, with their plan of places. */
export const SupervisionSection = ({ supervision }: Props) => {
  const t = useTranslations('private.thesislecturer.supervision');
  const tLevel = useTranslations('private.thesislecturer.level');

  return (
    <>
      {supervision.map(({ campaign, quota, assigned, free, works, applications }) => (
        <Card key={campaign.id} className="mb-6 rounded-2xl bg-white p-4 shadow-sm sm:p-6">
          <Heading4 className="mt-0 mb-1">{t('title')}</Heading4>
          <Description className="mt-0 mb-4">
            {t('subtitle', { ...getCampaignDescriptionValues(campaign, tLevel), quota, assigned, free })}
          </Description>
          {applications.length > 0 && (
            <ApplicationsList campaignId={campaign.id} applications={applications} free={free} />
          )}
          {works.length === 0 ? (
            <Paragraph className="my-0 text-sm text-neutral-600">{t('empty')}</Paragraph>
          ) : (
            <WorkSummaryTable campaign={campaign} works={works} />
          )}
        </Card>
      ))}
    </>
  );
};
