import { useTranslations } from 'next-intl';

import { Description, Heading4, Paragraph } from '@/components/typography';
import { ThesisCuratorView } from '@/types/models/thesis';

import { campaignParams } from '../utils/campaign-params';
import { Panel } from './panel';
import { WorkSummaryTable } from './work-summary-table';

interface Props {
  view: ThesisCuratorView;
}

/** «Мої групи» (FR-24): the thesis students of the groups the user curates; view only. */
export const CuratorSection = ({ view }: Props) => {
  const t = useTranslations('private.thesislecturer.curator');
  const tLevel = useTranslations('private.thesislecturer.level');

  return (
    <>
      {view.campaigns.length === 0 && (
        <Panel>
          <Paragraph className="my-0 text-sm text-neutral-600">{t('empty')}</Paragraph>
        </Panel>
      )}
      {view.campaigns.map(({ campaign, works }) => (
        <Panel key={campaign.id} className="mb-6">
          <Heading4 className="mt-0 mb-1">{t('title')}</Heading4>
          <Description className="mt-0 mb-4">
            {t('subtitle', { ...campaignParams(campaign, tLevel), count: works.length })}
          </Description>
          <WorkSummaryTable campaign={campaign} works={works} withSupervisor />
        </Panel>
      ))}
    </>
  );
};
