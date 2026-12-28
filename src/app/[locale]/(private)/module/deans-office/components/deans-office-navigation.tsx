'use client';

import { useTranslations } from 'next-intl';
import { useSelectedLayoutSegment } from 'next/navigation';
import { type ReactNode } from 'react';

import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2 } from '@/components/typography';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from '@/i18n/routing';

import { INTL_NAMESPACE, SECTIONS } from '../constants';

export function DeansOfficeNavigation({ title, children }: { title: string; children: ReactNode }) {
  const t = useTranslations(INTL_NAMESPACE);
  const activeSection = useSelectedLayoutSegment() ?? 'index';
  const modulePath = '/module/deans-office';
  const activeSectionLabel = SECTIONS.find(([value]) => value === activeSection)?.[1] ?? 'roster';
  return (
    <SubLayout breadcrumbs={[[modulePath, t('title')]]} pageTitle={t(activeSectionLabel)}>
      <div className="col-span-full flex min-w-0 flex-col gap-4">
        <Heading2>{title}</Heading2>

        <Tabs value={activeSection} className="flex min-w-0 flex-col gap-4" activationMode="manual">
          <div className="overflow-x-auto">
            <TabsList aria-label={t('title')} size="small">
              {SECTIONS.map(([value, sectionLabel]) => (
                <TabsTrigger asChild key={value} value={value}>
                  <Link href={value === 'index' ? modulePath : modulePath + '/' + value}>{t(sectionLabel)}</Link>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <TabsContent value={activeSection} className="mt-0 min-w-0">
            {children}
          </TabsContent>
        </Tabs>
      </div>
    </SubLayout>
  );
}
