import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getThesisCampaignWorks } from '@/actions/thesis.actions';
import { Card } from '@/components/ui/card';

import { TopicsTable } from '../../../components/topics-table';
import { getCampaignAccess } from '../../../utils/get-campaign-access';

const INTL_NAMESPACE = 'private.thesislecturer';

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('topics.title') };
}

export default async function ThesisTopicsPage({ params }: PageProps) {
  const { id } = await params;
  const [{ campaign, isCoordinator, canManage }, works] = await Promise.all([
    getCampaignAccess(id),
    getThesisCampaignWorks(id),
  ]);
  if (!works) {
    notFound();
  }

  return (
    <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      <TopicsTable campaignId={campaign.id} works={works} canManage={canManage} canExport={isCoordinator} />
    </Card>
  );
}
