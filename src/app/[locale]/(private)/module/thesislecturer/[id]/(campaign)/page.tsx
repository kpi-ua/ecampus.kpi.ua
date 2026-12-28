import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { getThesisCampaignWorks, getThesisSupervisors } from '@/actions/thesis.actions';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

import { AttentionSection } from '../../components/attention-section';
import { CampaignCounters } from '../../components/campaign-counters';
import { WorksTable } from '../../components/works-table';
import { getCampaignAccess } from '../../utils/get-campaign-access';

const INTL_NAMESPACE = 'private.thesislecturer';

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('works.title') };
}

export default async function ThesisWorksPage({ params }: PageProps) {
  const { id } = await params;
  const [{ campaign, canManage }, works, supervisors] = await Promise.all([
    getCampaignAccess(id),
    getThesisCampaignWorks(id),
    getThesisSupervisors(id),
  ]);
  if (!works || !supervisors) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <CampaignCounters works={works} />
      <Suspense fallback={<Skeleton className="h-40 w-full" />}>
        <AttentionSection campaign={campaign} works={works} />
      </Suspense>
      <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
        <WorksTable
          campaignId={campaign.id}
          works={works}
          supervisors={supervisors}
          itemCount={campaign.items.length}
          canManage={canManage}
        />
      </Card>
    </div>
  );
}
