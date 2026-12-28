import { getTranslations } from 'next-intl/server';

import { Card } from '@/components/ui/card';

import { CampaignDates } from '../../../components/campaign-dates';
import { CampaignItems } from '../../../components/campaign-items';
import { getCampaignAccess } from '../../../utils/get-campaign-access';

const INTL_NAMESPACE = 'private.thesislecturer';

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('items.tab') };
}

export default async function ThesisCampaignSettingsPage({ params }: PageProps) {
  const { id } = await params;
  const { campaign, canManage } = await getCampaignAccess(id);

  return (
    <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      {/* Keyed on the stored dates, so that the form follows «Закрити вибір зараз» instead of saving the old end. */}
      <CampaignDates
        key={[campaign.choiceDateStart, campaign.choiceDateEnd, campaign.topicDateEnd].join('|')}
        campaign={campaign}
        canManage={canManage}
      />
      <CampaignItems campaignId={campaign.id} items={campaign.items} canManage={canManage} />
    </Card>
  );
}
