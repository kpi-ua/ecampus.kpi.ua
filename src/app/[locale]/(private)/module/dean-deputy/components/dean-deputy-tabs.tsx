import { useTranslations } from 'next-intl';
import { ReactNode } from 'react';

import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2 } from '@/components/typography';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from '@/i18n/routing';

import { DeputyDeanSection } from '../types';
import { getDeputyDeanReportPath } from '../utils/report-path';

interface Props {
  pageTitle: string;
  root?: boolean;
  breadcrumb?: [string, string];
  section?: DeputyDeanSection;
  children: ReactNode;
}

export const DeputyDeanTabs = ({ section = 'monitoring', children, pageTitle, root, breadcrumb }: Props) => {
  const t = useTranslations('private.dean-deputy');

  const breadcrumbs = root ? [] : [[getDeputyDeanReportPath({ view: DeputyDeanView.Groups }), t('title')]];
  if (breadcrumb) {
    breadcrumbs.push(breadcrumb);
  }
  return (
    <SubLayout pageTitle={pageTitle} breadcrumbs={breadcrumbs}>
      <div className="col-span-full flex w-full min-w-0 flex-col gap-4 pb-8">
        <Heading2>{t('title')}</Heading2>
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
            <Card className="flex w-full max-w-[1320px] min-w-0 flex-col gap-6 rounded-[20px] bg-white p-5 shadow-lg sm:p-6">
              {children}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </SubLayout>
  );
};
