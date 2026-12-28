import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { ReactNode } from 'react';

import { getThesisCampaignWorks } from '@/actions/thesis.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { getCampaignDescriptionValues } from '@/components/thesis/utils/get-campaign-description-values';
import { Description, Heading2 } from '@/components/typography';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Show } from '@/components/utils/show';
import { formatDate } from '@/lib/utils';

import { CampaignActions } from '../../components/campaign-actions';
import { CampaignTabs } from '../../components/campaign-tabs';
import { THESIS_LECTURER_PATH } from '../../constants';
import { countWithoutSupervisor, countWithoutTopic } from '../../utils/count-works-in-plan';
import { getCampaignAccess } from '../../utils/get-campaign-access';

interface Props {
  children: ReactNode;
  params: Promise<{ id: string }>;
}

export default async function ThesisCampaignLayout({ children, params }: Props) {
  const t = await getTranslations('private.thesislecturer');
  const { id } = await params;
  const [{ campaign, isCoordinator, canManage }, works] = await Promise.all([
    getCampaignAccess(id),
    getThesisCampaignWorks(id),
  ]);
  if (!works) {
    notFound();
  }

  return (
    <SubLayout pageTitle={t('works.title')} breadcrumbs={[[THESIS_LECTURER_PATH, t('title')]]}>
      <div className="col-span-full flex min-w-0 flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <Heading2>{t('works.title')}</Heading2>
            <Description>
              {t(
                'works.subtitle',
                getCampaignDescriptionValues(campaign, (level) => t(`level.${level}`)),
              )}
            </Description>
          </div>
          <Show when={isCoordinator}>
            <CampaignActions campaign={campaign} canClose={canManage} />
          </Show>
        </div>
        <Show when={campaign.state === 'Archived'}>
          <Alert>
            <AlertDescription>
              {campaign.closedAt ? t('campaign.closed-at', { date: formatDate(campaign.closedAt) }) : t('errors.E4')}
            </AlertDescription>
          </Alert>
        </Show>
        <CampaignTabs
          campaignId={campaign.id}
          workCount={works.length}
          withoutSupervisorCount={countWithoutSupervisor(works)}
          withoutTopicCount={countWithoutTopic(works)}
        >
          {children}
        </CampaignTabs>
      </div>
    </SubLayout>
  );
}
