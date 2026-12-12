import { getTranslations } from 'next-intl/server';

import { getThesisCampaigns, getThesisDepartments, getThesisSupervision } from '@/actions/thesis.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Description, Heading2 } from '@/components/typography';
import { Show } from '@/components/utils/show';
import { LocaleProps } from '@/types/locale-props';

import { CampaignForm } from './components/campaign-form';
import { CampaignsTable } from './components/campaigns-table';
import { SupervisionSection } from './components/supervision-section';

const INTL_NAMESPACE = 'private.thesislecturer';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('title') };
}

export default async function ThesisLecturerPage() {
  const t = await getTranslations(INTL_NAMESPACE);
  const [departments, campaigns, supervision] = await Promise.all([
    getThesisDepartments(),
    getThesisCampaigns(),
    getThesisSupervision(),
  ]);
  const managed = departments.filter((department) => department.canManage);

  return (
    <SubLayout pageTitle={t('title')}>
      <div className="col-span-12">
        <div className="mb-6 max-w-2xl">
          <Heading2>{t('title')}</Heading2>
          <Description>{t('subtitle')}</Description>
        </div>
        <SupervisionSection supervision={supervision} />
        <Show when={managed.length > 0}>
          <CampaignForm departments={managed} />
        </Show>
        <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
          <CampaignsTable campaigns={campaigns} managedDepartmentIds={managed.map((department) => department.id)} />
        </div>
      </div>
    </SubLayout>
  );
}
