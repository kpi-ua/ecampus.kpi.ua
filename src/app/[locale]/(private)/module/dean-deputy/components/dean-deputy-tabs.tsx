'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from '@/i18n/routing';

import { SECTIONS } from '../constants';
import { type DeputyDeanSection } from '../types';
import { getDeputyDeanReportPath } from '../utils/report-path';

interface Props {
  section: DeputyDeanSection;
  children: ReactNode;
}

export const DeputyDeanTabs = ({ section, children }: Props) => {
  const t = useTranslations('private.dean-deputy');

  return (
    <Tabs value={section} activationMode="manual">
      <div className="overflow-x-auto">
        <TabsList className="bg-white" size="medium" aria-label={t('title')}>
          {SECTIONS.map(([sectionKey, view]) => (
            <TabsTrigger asChild key={sectionKey} value={sectionKey} className="h-9">
              <Link href={getDeputyDeanReportPath({ view })}>{t(`sections.${sectionKey}`)}</Link>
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
