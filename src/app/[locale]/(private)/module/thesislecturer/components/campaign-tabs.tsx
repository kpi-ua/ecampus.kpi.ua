'use client';

import { useTranslations } from 'next-intl';
import { useSelectedLayoutSegment } from 'next/navigation';
import { ReactNode } from 'react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRouter } from '@/i18n/routing';

import { THESIS_LECTURER_PATH } from '../constants';

/** The list of works is the campaign's own route; the other tabs are routes under it. */
const WORKS_TAB = 'works';

interface Props {
  campaignId: number;
  workCount: number;
  withoutSupervisorCount: number;
  withoutTopicCount: number;
  children: ReactNode;
}

export const CampaignTabs = ({ campaignId, workCount, withoutSupervisorCount, withoutTopicCount, children }: Props) => {
  const t = useTranslations('private.thesislecturer');
  const router = useRouter();
  const currentTab = useSelectedLayoutSegment() ?? WORKS_TAB;

  const tabs = [
    { value: WORKS_TAB, label: t('works.tab', { count: workCount }) },
    { value: 'distribution', label: t('distribution.tab', { count: withoutSupervisorCount }) },
    { value: 'topics', label: t('topics.tab', { count: withoutTopicCount }) },
    { value: 'admission', label: t('admission.tab') },
    { value: 'boards', label: t('boards.tab') },
    { value: 'campaign', label: t('items.tab') },
  ];

  const handleTabChange = (value: string) => {
    const campaignPath = `${THESIS_LECTURER_PATH}/${campaignId}`;
    router.push(value === WORKS_TAB ? campaignPath : `${campaignPath}/${value}`);
  };

  return (
    <Tabs value={currentTab} activationMode="manual" onValueChange={handleTabChange} className="min-w-0">
      <div className="overflow-x-auto">
        <TabsList className="bg-white" size="medium" aria-label={t('works.title')}>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="h-9">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <TabsContent value={currentTab} className="mt-5 min-w-0">
        {children}
      </TabsContent>
    </Tabs>
  );
};
