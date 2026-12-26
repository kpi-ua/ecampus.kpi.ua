import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getThesisBoards, getThesisCampaignWorks } from '@/actions/thesis.actions';
import { Card } from '@/components/ui/card';

import { BoardsPanel } from '../../../components/boards-panel';
import { getCampaignAccess } from '../../../utils/get-campaign-access';

const INTL_NAMESPACE = 'private.thesislecturer';

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('boards.tab') };
}

export default async function ThesisBoardsPage({ params }: PageProps) {
  const { id } = await params;
  const [{ campaign, canManage }, works, boards] = await Promise.all([
    getCampaignAccess(id),
    getThesisCampaignWorks(id),
    getThesisBoards(id),
  ]);
  if (!works || !boards) {
    notFound();
  }

  return (
    <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      <BoardsPanel
        campaignId={campaign.id}
        studyYear={campaign.studyYear}
        boards={boards}
        works={works}
        items={campaign.items}
        canManage={canManage}
      />
    </Card>
  );
}
