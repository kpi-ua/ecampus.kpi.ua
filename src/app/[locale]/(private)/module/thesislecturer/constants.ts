import { ThesisMarkState, ThesisTopicState, ThesisWorkSummary } from '@/types/models/thesis';

export const THESIS_LECTURER_PATH = '/module/thesislecturer';

export const MAX_TOPIC_LENGTH = 1000;

export const MAX_ORDER_NUMBER_LENGTH = 64;

/** Topics that can go into the submission and an order. */
const READY_TOPIC_STATES: readonly ThesisTopicState[] = ['Agreed', 'Ordered'];

export const isTopicReady = (work: ThesisWorkSummary) => READY_TOPIC_STATES.includes(work.topic.state);

export const MAX_MARK_COMMENT_LENGTH = 2000;

export const MAX_NOTE_LENGTH = 4000;

export const thesisCardPath = (campaignId: number, studentId: number) =>
  `${THESIS_LECTURER_PATH}/${campaignId}/students/${studentId}`;

export const MARK_BADGE: Record<ThesisMarkState, 'neutral' | 'success' | 'orange' | 'default'> = {
  NotDone: 'neutral',
  Done: 'success',
  Returned: 'orange',
  NotNeeded: 'default',
};

export const MAX_BOARD_NUMBER_LENGTH = 32;

export const MAX_BOARD_MEMBERS_LENGTH = 2000;

export const TOPIC_BADGE: Record<ThesisTopicState, 'neutral' | 'blue' | 'orange' | 'success' | 'purple'> = {
  None: 'neutral',
  Proposed: 'blue',
  Returned: 'orange',
  Agreed: 'success',
  Ordered: 'purple',
};
