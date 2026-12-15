'use client';

import { useTranslations } from 'next-intl';
import { ReactNode } from 'react';

import { DeputyDeanTableCard } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-table-card';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/deputy-dean/constants';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from '@/i18n/routing';

import { DeputyDeanSection } from '../types';
import { getDeputyDeanReportPath } from '../utils/report-path';

interface Props {
  section: DeputyDeanSection;
  children: ReactNode;
}

export const DeputyDeanTabs = ({ section, children }: Props) => {
  const t = useTranslations('private.deputy-dean');

  return (
    <Tabs value={section} activationMode="manual">
      <TabsList className="bg-white" aria-label={t('title')}>
        <TabsTrigger value="groups" asChild>
          <Link href={getDeputyDeanReportPath({ view: DeputyDeanView.Groups })}>{t('sections.groups')}</Link>
        </TabsTrigger>
        <TabsTrigger value="monitoring" asChild>
          <Link href={getDeputyDeanReportPath({ view: DeputyDeanView.MonitoringGroups })}>
            {t('sections.monitoring')}
          </Link>
        </TabsTrigger>
      </TabsList>
      <TabsContent value={section} className="mt-5 min-w-0">
        <DeputyDeanTableCard>{children}</DeputyDeanTableCard>
      </TabsContent>
    </Tabs>
  );
};
