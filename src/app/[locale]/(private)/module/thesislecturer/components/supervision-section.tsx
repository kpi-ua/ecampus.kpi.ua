import { useTranslations } from 'next-intl';

import { Description, Heading4, Paragraph } from '@/components/typography';
import { ThesisSupervisedCampaign } from '@/types/models/thesis';

import { campaignParams } from '../utils/campaign-params';
import { ApplicationsList } from './applications-list';
import { Panel } from './panel';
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
        <Panel key={campaign.id} className="mb-6">
          <Heading4 className="mt-0 mb-1">{t('title')}</Heading4>
          <Description className="mt-0 mb-4">
            {t('subtitle', { ...campaignParams(campaign, tLevel), quota, assigned, free })}
          </Description>
          {applications.length > 0 && (
            <ApplicationsList campaignId={campaign.id} applications={applications} free={free} />
          )}
          {works.length === 0 ? (
            <Paragraph className="my-0 text-sm text-neutral-600">{t('empty')}</Paragraph>
          ) : (
            <WorkSummaryTable campaign={campaign} works={works} />
          )}
        </Panel>
      ))}
    </>
  );
};
