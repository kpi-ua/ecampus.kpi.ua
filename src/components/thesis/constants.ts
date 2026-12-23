import { ThesisMarkState, ThesisTopicState } from '@/types/models/thesis';

export const MAX_TOPIC_LENGTH = 1000;

export const MAX_MARK_COMMENT_LENGTH = 2000;

export const MAX_NOTE_LENGTH = 4000;

export const MARK_BADGE: Record<ThesisMarkState, 'neutral' | 'success' | 'orange' | 'default'> = {
  NotDone: 'neutral',
  Done: 'success',
  Returned: 'orange',
  NotNeeded: 'default',
};

export const TOPIC_BADGE: Record<ThesisTopicState, 'neutral' | 'blue' | 'orange' | 'success' | 'purple'> = {
  None: 'neutral',
  Proposed: 'blue',
  Returned: 'orange',
  Agreed: 'success',
  Ordered: 'purple',
};
