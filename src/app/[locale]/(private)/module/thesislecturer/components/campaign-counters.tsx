import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { ThesisWorkSummary } from '@/types/models/thesis';

import { isTopicReady } from '../constants';

interface Props {
  works: ThesisWorkSummary[];
}

/** The counters of the department's list (FR-10). */
export const CampaignCounters = ({ works }: Props) => {
  const t = useTranslations('private.thesislecturer.counters');

  const inPlan = works.filter((work) => work.inStudyPlan);
  const withAdmission = inPlan.some((work) => work.admission);
  const count = (matches: (work: ThesisWorkSummary) => boolean) => inPlan.filter(matches).length;
  const counters: [string, number][] = [
    [t('students'), inPlan.length],
    [t('without-supervisor'), count((work) => work.assignmentState !== 'Assigned')],
    [t('with-topic'), count(isTopicReady)],
    [t('ordered'), count((work) => work.topic.state === 'Ordered')],
    ...(withAdmission ? [[t('admitted'), count((work) => !!work.admission?.admitted)] as [string, number]] : []),
    [t('queued'), count((work) => !!work.defence)],
    [t('not-in-plan'), works.length - inPlan.length],
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
      {counters.map(([label, value]) => (
        <div key={label} className="rounded-xl bg-white p-3 shadow-sm">
          <dt>
            <Paragraph className="my-0 text-xs text-neutral-600">{label}</Paragraph>
          </dt>
          <dd className="text-2xl font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
};
