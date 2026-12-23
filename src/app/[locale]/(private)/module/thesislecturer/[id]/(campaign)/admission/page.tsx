import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getThesisCampaignWorks, getThesisMarks } from '@/actions/thesis.actions';
import { Card } from '@/components/ui/card';

import { AdmissionTable } from '../../../components/admission-table';
import { getCampaignAccess } from '../../../utils/get-campaign-access';

const INTL_NAMESPACE = 'private.thesislecturer';

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('admission.tab') };
}

export default async function ThesisAdmissionPage({ params }: PageProps) {
  const { id } = await params;
  const [{ campaign, canManage }, works, marks] = await Promise.all([
    getCampaignAccess(id),
    getThesisCampaignWorks(id),
    getThesisMarks(id),
  ]);
  if (!works || !marks) {
    notFound();
  }

  return (
    <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      <AdmissionTable
        campaignId={campaign.id}
        items={campaign.items}
        works={works}
        marks={marks}
        canManage={canManage}
      />
    </Card>
  );
}
