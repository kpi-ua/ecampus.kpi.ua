import { getTranslations } from 'next-intl/server';

import { getThesisChoice, getThesisStudentCard, getThesisStudentView } from '@/actions/thesis.actions';
import { WorkCard } from '@/app/[locale]/(private)/module/thesislecturer/components/work-card';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Description, Heading2, Paragraph } from '@/components/typography';
import { LocaleProps } from '@/types/locale-props';

import { ChoiceSection } from './components/choice-section';

const INTL_NAMESPACE = 'private.thesis';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('title') };
}

export default async function ThesisPage() {
  const t = await getTranslations(INTL_NAMESPACE);
  const card = await getThesisStudentCard();
  // Without a card the student is told why: no thesis this year, or the study plan could not be read.
  const view = card ? null : await getThesisStudentView();
  const campaign = card?.campaign ?? view?.campaign ?? null;
  const choice = card && card.work.assignmentState !== 'Assigned' ? await getThesisChoice() : null;

  return (
    <SubLayout pageTitle={t('title')}>
      <div className="col-span-12 flex flex-col gap-6">
        <div className="max-w-2xl">
          <Heading2>{t('title')}</Heading2>
          <Description>
            {campaign
              ? t('subtitle', {
                  department: campaign.departmentName,
                  year: `${campaign.studyYear}/${campaign.studyYear + 1}`,
                  level: t(`level.${campaign.level}`),
                })
              : t(view?.studyPlanAvailable === false ? 'unavailable' : 'not-a-thesis-student')}
          </Description>
        </div>
        {card && (
          <>
            {choice &&
              (choice.state === 'NoWindow' ? (
                <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
                  <Paragraph className="my-0 text-sm text-neutral-600">{t('supervisor-pending')}</Paragraph>
                </div>
              ) : (
                <ChoiceSection choice={choice} />
              ))}
            <WorkCard card={card} />
          </>
        )}
      </div>
    </SubLayout>
  );
}
