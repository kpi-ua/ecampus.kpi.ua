import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getThesisStaff, getThesisSupervisors } from '@/actions/thesis.actions';
import { Card } from '@/components/ui/card';

import { SupervisorsPanel } from '../../../components/supervisors-panel';
import { getCampaignAccess } from '../../../utils/get-campaign-access';

const INTL_NAMESPACE = 'private.thesislecturer';

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('distribution.title') };
}

export default async function ThesisDistributionPage({ params }: PageProps) {
  const { id } = await params;
  const [{ campaign, canManage }, supervisors] = await Promise.all([getCampaignAccess(id), getThesisSupervisors(id)]);
  if (!supervisors) {
    notFound();
  }
  const staff = canManage ? await getThesisStaff(id) : null;

  return (
    <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      <SupervisorsPanel
        key={campaign.defaultQuota ?? 'none'}
        campaignId={campaign.id}
        defaultQuota={campaign.defaultQuota}
        supervisors={supervisors}
        staff={staff}
      />
    </Card>
  );
}
