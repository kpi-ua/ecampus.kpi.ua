'use client';

import { useTranslations } from 'next-intl';
import { useSelectedLayoutSegments } from 'next/navigation';
import { type ReactNode } from 'react';

import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading1 } from '@/components/typography';
import { Card } from '@/components/ui/card';

import { DeputyDeanView } from '../constants';
import { type DeputyDeanSection } from '../types';
import { getDeputyDeanReportPath } from '../utils/report-path';
import { DeputyDeanTabs } from './dean-deputy-tabs';

interface Props {
  children: ReactNode;
  pageTitle?: string;
  breadcrumb?: [string, string];
  section?: DeputyDeanSection;
}

export const DeputyDeanPageLayout = ({ children, pageTitle, breadcrumb, section }: Props) => {
  const t = useTranslations('private.dean-deputy');
  const [segment, subsection] = useSelectedLayoutSegments();

  if (!pageTitle && (segment === 'groups' || subsection)) {
    return children;
  }

  const activeSection = section ?? (pageTitle || segment === 'monitoring' ? 'monitoring' : 'groups');
  const title = pageTitle ?? (activeSection === 'groups' ? t('sections.groups') : t('navigation.departments'));
  const breadcrumbs = [[getDeputyDeanReportPath({ view: DeputyDeanView.Groups }), t('title')]];
  if (pageTitle && activeSection === 'monitoring') {
    breadcrumbs.push([getDeputyDeanReportPath({ view: DeputyDeanView.MonitoringGroups }), t('sections.monitoring')]);
  }
  if (breadcrumb) {
    breadcrumbs.push(breadcrumb);
  }

  return (
    <SubLayout pageTitle={title} breadcrumbs={breadcrumbs}>
      <div className="col-span-full grid w-full max-w-[1320px] min-w-0 gap-4 pb-8">
        <Heading1 className="text-3xl leading-tight lg:text-[36px] lg:leading-tight">{t('title')}</Heading1>
        <DeputyDeanTabs section={activeSection}>
          <Card className="flex w-full min-w-0 flex-col gap-6 rounded-[20px] bg-white p-5 shadow-lg sm:p-6">
            {children}
          </Card>
        </DeputyDeanTabs>
      </div>
    </SubLayout>
  );
};
