import { getTranslations } from 'next-intl/server';

import { getThesisChoice, getThesisStudentCard } from '@/actions/thesis.actions';
import { Panel } from '@/app/[locale]/(private)/module/thesislecturer/components/panel';
import { WorkCard } from '@/app/[locale]/(private)/module/thesislecturer/components/work-card';
import { campaignParams } from '@/app/[locale]/(private)/module/thesislecturer/utils/campaign-params';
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
                  campaignParams(card.campaign, (level) => t(`level.${level}`)),
                )
              : t('not-a-thesis-student')}
          </Description>
        </div>
        {card && (
          <>
            {choosing &&
              (choice.state === 'NoWindow' ? (
                <Panel>
                  <Paragraph className="my-0 text-sm text-neutral-600">{t('supervisor-pending')}</Paragraph>
                </Panel>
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
