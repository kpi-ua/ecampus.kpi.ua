'use client';

import { useTranslations } from 'next-intl';
import { useSelectedLayoutSegment } from 'next/navigation';
import { type ReactNode } from 'react';

import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2 } from '@/components/typography';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from '@/i18n/routing';

import { INTL_NAMESPACE } from '../constants';

const sections = [
  ['index', 'roster'],
  ['disciplines', 'disciplines'],
  ['reports', 'reports'],
  ['groups', 'groups'],
] as const;
export function DeansOfficeNavigation({ children }: { children: ReactNode }) {
  const t = useTranslations(INTL_NAMESPACE);
  const active = useSelectedLayoutSegment() ?? 'index';
  const path = '/module/deans-office';
  const label = sections.find(([value]) => value === active)?.[1] ?? 'roster';
  return (
    <SubLayout breadcrumbs={[[path, t('title')]]} pageTitle={t(label)}>
      <div className="col-span-full flex min-w-0 flex-col gap-4">
        <Heading2>{t('title')}</Heading2>

        <Tabs value={active} className="flex min-w-0 flex-col gap-4" activationMode="manual">
          <div className="overflow-x-auto">
            <TabsList aria-label={t('title')} size="small">
              {sections.map(([value, label]) => (
                <TabsTrigger asChild key={value} value={value}>
                  <Link href={value === 'index' ? path : path + '/' + value}>{t(label)}</Link>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <TabsContent value={active} className="mt-0 min-w-0">
            {children}
          </TabsContent>
        </Tabs>
      </div>
    </SubLayout>
  );
}
