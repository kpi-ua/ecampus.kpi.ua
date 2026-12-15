'use client';

import { useTranslations } from 'next-intl';

import { Heading3 } from '@/components/typography';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from '@/i18n/routing';

import { DeputyDeanView } from '../constants';
import { getDeputyDeanReportPath } from '../utils/report-path';

const views = [DeputyDeanView.MonitoringGroups, DeputyDeanView.Employees, DeputyDeanView.Summary] as const;
interface Props {
  view: (typeof views)[number];
}
export const DeputyDeanMonitoringTabs = ({ view }: Props) => {
  const t = useTranslations('private.deputy-dean');
  const titles = {
    [DeputyDeanView.MonitoringGroups]: t('navigation.departments'),
    [DeputyDeanView.Employees]: t('navigation.lecturers'),
    [DeputyDeanView.Summary]: t('summaryTitle'),
  };
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Heading3 className="text-xl lg:text-2xl lg:leading-xl">{titles[view]}</Heading3>
      <Tabs value={view} activationMode="manual" className="max-w-full overflow-x-auto">
        <TabsList className="bg-white" size="small" aria-label={t('sections.monitoring')}>
          {views.map((item) => (
            <TabsTrigger key={item} value={item} asChild>
              <Link href={getDeputyDeanReportPath({ view: item })}>{t(`views.${item}`)}</Link>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
};
