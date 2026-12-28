import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { ThesisWorkSummary } from '@/types/models/thesis';

import { countWithoutSupervisor, countWorksInPlan } from '../utils/count-works-in-plan';
import { isTopicReady } from '../utils/is-topic-ready';

interface Props {
  works: ThesisWorkSummary[];
}

/** The counters of the department's list (FR-10). */
export const CampaignCounters = ({ works }: Props) => {
  const t = useTranslations('private.thesislecturer.counters');

  const inPlanCount = countWorksInPlan(works, () => true);
  const withAdmission = countWorksInPlan(works, (work) => !!work.admission) > 0;
  const counters = [
    { label: t('students'), value: inPlanCount },
    { label: t('without-supervisor'), value: countWithoutSupervisor(works) },
    { label: t('with-topic'), value: countWorksInPlan(works, isTopicReady) },
    { label: t('ordered'), value: countWorksInPlan(works, (work) => work.topic.state === 'Ordered') },
    ...(withAdmission
      ? [{ label: t('admitted'), value: countWorksInPlan(works, (work) => !!work.admission?.admitted) }]
      : []),
    { label: t('queued'), value: countWorksInPlan(works, (work) => !!work.defence) },
    { label: t('not-in-plan'), value: works.length - inPlanCount },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
      {counters.map(({ label, value }) => (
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
