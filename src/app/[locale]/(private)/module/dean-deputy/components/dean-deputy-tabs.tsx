'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRouter } from '@/i18n/routing';

import { DeputyDeanView } from '../constants';
import { type DeputyDeanSection } from '../types';
import { getDeputyDeanReportPath } from '../utils/report-path';

const sections = ['groups', 'monitoring'] as const;

interface Props {
  section: DeputyDeanSection;
  children: ReactNode;
}

export const DeputyDeanTabs = ({ section, children }: Props) => {
  const t = useTranslations('private.dean-deputy');
  const router = useRouter();

  const handleSectionChange = (value: string) =>
    router.push(
      getDeputyDeanReportPath({
        view: value === 'groups' ? DeputyDeanView.Groups : DeputyDeanView.MonitoringGroups,
      }),
    );

  return (
    <Tabs value={section} activationMode="manual" onValueChange={handleSectionChange}>
      <div className="overflow-x-auto">
        <TabsList className="bg-white" size="medium" aria-label={t('title')}>
          {sections.map((item) => (
            <TabsTrigger key={item} value={item} className="h-9">
              {t(`sections.${item}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <TabsContent value={section} className="mt-5 min-w-0">
        {children}
      </TabsContent>
    </Tabs>
  );
};
