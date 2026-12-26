import { getTranslations } from 'next-intl/server';
import { type SearchParams } from 'nuqs/server';

import { getStudyPlanFilters, getStudyPlanOverview } from '@/actions/study-plan.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2, Paragraph } from '@/components/typography';
import { type LocaleProps } from '@/types/locale-props';

import { StudyPlanContent } from './components/study-plan-content';
import { StudyPlanTable } from './components/study-plan-table';
import { loadStudyPlanSearchParams } from './search-params';

const INTL_NAMESPACE = 'private.rnp';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('title') };
}

export default async function StudyPlanPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [t, query] = await Promise.all([getTranslations(INTL_NAMESPACE), loadStudyPlanSearchParams(searchParams)]);
  const filters = await getStudyPlanFilters(query);
  const planId = filters.plan.selectedId;
  const overview = planId === null ? null : await getStudyPlanOverview(planId, query.groupId);

  return (
    <SubLayout pageTitle={t('title')}>
      <div className="col-span-12 w-full min-w-0 px-2 sm:px-4 md:px-0">
        <Heading2>{t('title')}</Heading2>
        {overview ? (
          <StudyPlanContent
            filters={filters}
            groupId={overview.groupId}
            groups={overview.groups}
            sections={{
              hours: <StudyPlanTable cycles={overview.cycles} view="hours" />,
              controls: <StudyPlanTable cycles={overview.cycles} view="controls" />,
              semesters: <StudyPlanTable cycles={overview.cycles} view="semesters" />,
            }}
          />
        ) : (
          <Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('noPlans')}</Paragraph>
        )}
      </div>
    </SubLayout>
  );
}
