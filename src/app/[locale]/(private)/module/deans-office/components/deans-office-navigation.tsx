'use client';

import { useTranslations } from 'next-intl';
import { useSelectedLayoutSegment } from 'next/navigation';
import { type ReactNode } from 'react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from '@/i18n/routing';

import { INTL_NAMESPACE } from '../constants';

const sections = [
  ['index', 'roster'],
  ['disciplines', 'disciplines'],
  ['reports', 'reports'],
  ['groups', 'groups'],
] as const;
const disciplineSections = [
  ['index', 'disciplineSettings'],
  ['missing', 'missing'],
] as const;

export function DeansOfficeNavigation({
  children,
  disciplines = false,
}: {
  children: ReactNode;
  disciplines?: boolean;
}) {
  const t = useTranslations(INTL_NAMESPACE);
  const active = useSelectedLayoutSegment() ?? 'index';

  const tabs = disciplines ? disciplineSections : sections;
  const path = disciplines ? '/module/deans-office/disciplines' : '/module/deans-office';
  return (
    <Tabs value={active} className="flex min-w-0 flex-col gap-4" activationMode="manual">
      <div className="overflow-x-auto">
        <TabsList aria-label={t(disciplines ? 'disciplines' : 'title')} size="small">
          {tabs.map(([value, label]) => (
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
  );
}
