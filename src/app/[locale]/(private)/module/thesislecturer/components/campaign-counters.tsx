import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { ThesisStudent, ThesisWorkSummary } from '@/types/models/thesis';

interface Props {
  works: ThesisWorkSummary[];
  unmatched: ThesisStudent[];
}

/** The counters of the department's list (FR-10). */
export const CampaignCounters = ({ works, unmatched }: Props) => {
  const t = useTranslations('private.thesislecturer.counters');

  const inPlan = works.filter((work) => work.inStudyPlan !== false);
  const withAdmission = inPlan.some((work) => work.admission);
  const counters: [string, number][] = [
    [t('students'), inPlan.length],
    [t('without-supervisor'), inPlan.filter((work) => work.assignmentState !== 'Assigned').length],
    [t('with-topic'), inPlan.filter((work) => work.topic.state === 'Agreed' || work.topic.state === 'Ordered').length],
    [t('ordered'), inPlan.filter((work) => work.topic.state === 'Ordered').length],
    ...(withAdmission
      ? [[t('admitted'), inPlan.filter((work) => work.admission?.admitted).length] as [string, number]]
      : []),
    [t('queued'), inPlan.filter((work) => work.defence).length],
    [t('not-in-plan'), works.length - inPlan.length],
    [t('unmatched'), unmatched.length],
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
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
