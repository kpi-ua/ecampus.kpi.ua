import { getTranslations } from 'next-intl/server';

import { getThesisChoice, getThesisStudentCard } from '@/actions/thesis.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { getCampaignDescriptionValues } from '@/components/thesis/utils/get-campaign-description-values';
import { WorkCard } from '@/components/thesis/work-card';
import { Description, Heading2, Paragraph } from '@/components/typography';
import { Card } from '@/components/ui/card';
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
  const [card, choice] = await Promise.all([getThesisStudentCard(), getThesisChoice()]);
  // An assigned student has nothing to choose: the card names the supervisor.
  const choosing = !!card && card.work.assignmentState !== 'Assigned';

  return (
    <SubLayout pageTitle={t('title')}>
      <div className="col-span-12 flex flex-col gap-6">
        <div className="max-w-2xl">
          <Heading2>{t('title')}</Heading2>
          <Description>
            {card
              ? t(
                  'subtitle',
                  getCampaignDescriptionValues(card.campaign, (level) => t(`level.${level}`)),
                )
              : t('not-a-thesis-student')}
          </Description>
        </div>
        {card && (
          <>
            {choosing &&
              (choice.state === 'NoWindow' ? (
                <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
                  <Paragraph className="my-0 text-sm text-neutral-600">{t('supervisor-pending')}</Paragraph>
                </Card>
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
