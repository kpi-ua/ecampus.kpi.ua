import { getTranslations } from 'next-intl/server';
import { type SearchParams } from 'nuqs/server';

import { getStudyPlanCatalog, getStudyPlanDetails } from '@/actions/study-plan.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2, Paragraph } from '@/components/typography';
import { type LocaleProps } from '@/types/locale-props';

import { StudyPlanFilters } from './components/study-plan-filters';
import { StudyPlanTable } from './components/study-plan-table';
import { loadStudyPlanSearchParams } from './search-params';
import { selectStudyPlan } from './utils/select-study-plan';

const INTL_NAMESPACE = 'private.rnp';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('title') };
}

export default async function StudyPlanPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [t, query, catalog] = await Promise.all([
    getTranslations(INTL_NAMESPACE),
    loadStudyPlanSearchParams(searchParams),
    getStudyPlanCatalog(),
  ]);
  const { filters, plan } = selectStudyPlan(catalog, query);
  const details = plan ? await getStudyPlanDetails(plan.id, query.groupId) : null;

  return (
    <SubLayout pageTitle={t('title')}>
      <div className="col-span-12 w-full min-w-0 px-2 sm:px-4 md:px-0">
        <Heading2>{t('title')}</Heading2>
        {details ? (
          <>
            <StudyPlanFilters filters={filters} groupId={details.groupId} groups={details.groups} />
            <StudyPlanTable details={details} view={query.view} />
          </>
        ) : (
          <Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('noPlans')}</Paragraph>
        )}
      </div>
    </SubLayout>
  );
}
