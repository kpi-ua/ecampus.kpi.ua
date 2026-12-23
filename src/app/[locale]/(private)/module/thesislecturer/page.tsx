import { getTranslations } from 'next-intl/server';

import {
  getThesisCampaigns,
  getThesisCuratedCampaigns,
  getThesisDepartments,
  getThesisSupervision,
} from '@/actions/thesis.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Description, Heading2 } from '@/components/typography';
import { Card } from '@/components/ui/card';
import { TabsContent, TabsList, TabSheetTrigger } from '@/components/ui/tabs';
import { Show } from '@/components/utils/show';
import { LocaleProps } from '@/types/locale-props';

import { CampaignForm } from './components/campaign-form';
import { CampaignsTable } from './components/campaigns-table';
import { CuratorSection } from './components/curator-section';
import { SupervisionSection } from './components/supervision-section';
import { UrlTabs } from './components/url-tabs';

const INTL_NAMESPACE = 'private.thesislecturer';

type View = 'supervision' | 'groups' | 'department';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('title') };
}

/**
 * One page for every staff role (section 6): a user with several roles switches «Мої дипломники», «Мої групи» and
 * «Кафедра»; each shows only what that role gives.
 */
export default async function ThesisLecturerPage() {
  const t = await getTranslations(INTL_NAMESPACE);
  const [departments, campaigns, supervision, curated] = await Promise.all([
    getThesisDepartments(),
    getThesisCampaigns(),
    getThesisSupervision(),
    getThesisCuratedCampaigns(),
  ]);
  const managed = departments.filter((department) => department.canManage);

  const views: View[] = [];
  if (supervision.length > 0) {
    views.push('supervision');
  }
  if (curated.length > 0) {
    views.push('groups');
  }
  if (departments.length > 0 || views.length === 0) {
    views.push('department');
  }

  return (
    <SubLayout pageTitle={t('title')}>
      <div className="col-span-12">
        <div className="mb-6 max-w-2xl">
          <Heading2>{t('title')}</Heading2>
          <Description>{t('subtitle')}</Description>
        </div>
        <UrlTabs tabs={views}>
          <Show when={views.length > 1}>
            <div className="mb-4 overflow-x-auto">
              <TabsList className="h-auto justify-start rounded-none border-0 bg-transparent p-0" size="small">
                {views.map((view) => (
                  <TabSheetTrigger key={view} value={view}>
                    {t(`views.${view}`)}
                  </TabSheetTrigger>
                ))}
              </TabsList>
            </div>
          </Show>
          <TabsContent value="supervision" className="mt-0">
            <SupervisionSection supervision={supervision} />
          </TabsContent>
          <TabsContent value="groups" className="mt-0">
            <CuratorSection campaigns={curated} />
          </TabsContent>
          <TabsContent value="department" className="mt-0">
            <Show when={managed.length > 0}>
              <CampaignForm departments={managed} />
            </Show>
            <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
              <CampaignsTable campaigns={campaigns} managedDepartmentIds={managed.map((department) => department.id)} />
            </Card>
          </TabsContent>
        </UrlTabs>
      </div>
    </SubLayout>
  );
}
