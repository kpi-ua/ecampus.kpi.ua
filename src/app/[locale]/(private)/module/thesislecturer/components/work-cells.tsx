import { useTranslations } from 'next-intl';

import { Description } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { TableCell } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { ThesisTopicState, ThesisWorkSummary } from '@/types/models/thesis';

import { TOPIC_BADGE } from '../constants';
import { AdmissionBadge } from './admission-badge';
import { DefenceSummary } from './defence-summary';
import { StudentLink } from './student-link';

interface StudentCellProps {
  campaignId: number;
  work: ThesisWorkSummary;
  /** Marks a student who is no longer among the department's thesis students. */
  withPlanState?: boolean;
}

/** The student's name, opening the card of their work, and their group. */
export const StudentCell = ({ campaignId, work, withPlanState = false }: StudentCellProps) => {
  const t = useTranslations('private.thesislecturer.works');

  return (
    <TableCell>
      <StudentLink campaignId={campaignId} work={work} />
      <Description className="my-0 text-xs">{work.groupName}</Description>
      <Show when={withPlanState && !work.inStudyPlan}>
        <Badge variant="orange" className="mt-1">
          {t('not-in-plan')}
        </Badge>
      </Show>
    </TableCell>
  );
};

interface SupervisorCellProps {
  work: ThesisWorkSummary;
  /** Adds the state of the assignment under the name. */
  withState?: boolean;
}

/** The supervisor, also the one whose decision on the student's application is awaited. */
export const SupervisorCell = ({ work, withState = false }: SupervisorCellProps) => {
  const t = useTranslations('private.thesislecturer.works');

  return (
    <TableCell>
      {work.assignmentState === 'None' ? EMPTY_VALUE : work.supervisorName}
      <Show when={withState}>
        <Badge variant={work.assignmentState === 'Assigned' ? 'success' : 'neutral'} className="mt-1 block w-fit">
          {t(`assignment.${work.assignmentState}`)}
        </Badge>
      </Show>
    </TableCell>
  );
};

interface TopicBadgeProps {
  state: ThesisTopicState;
  className?: string;
}

export const TopicBadge = ({ state, className }: TopicBadgeProps) => {
  const t = useTranslations('private.thesislecturer.topics.state-name');

  return (
    <Badge variant={TOPIC_BADGE[state]} className={className}>
      {t(state)}
    </Badge>
  );
};

interface TopicCellProps {
  work: ThesisWorkSummary;
  /** Adds the state of the topic under it. */
  withState?: boolean;
  withEnglish?: boolean;
}

export const TopicCell = ({ work, withState = true, withEnglish = false }: TopicCellProps) => (
  <TableCell className="max-w-md whitespace-normal">
    {work.topic.uk ?? EMPTY_VALUE}
    <Show when={withEnglish && !!work.topic.en}>
      <Description className="my-0 text-xs">{work.topic.en}</Description>
    </Show>
    <Show when={withState}>
      <TopicBadge state={work.topic.state} className="mt-1 block w-fit" />
    </Show>
  </TableCell>
);

interface ProgressCellProps {
  work: ThesisWorkSummary;
  /** The number of the campaign's items. */
  itemCount: number;
}

/** «Виконано N з M»: the items done or «not needed». */
export const ProgressCell = ({ work, itemCount }: ProgressCellProps) => {
  const t = useTranslations('private.thesislecturer.works');

  return <TableCell>{t('items-done', { done: work.itemsDone, total: itemCount })}</TableCell>;
};

/** The admission and the place in the defence queue. */
export const DefenceCell = ({ work }: { work: ThesisWorkSummary }) => (
  <TableCell>
    <AdmissionBadge admission={work.admission} />
    <DefenceSummary defence={work.defence} className="my-1 text-xs text-neutral-600" />
  </TableCell>
);
