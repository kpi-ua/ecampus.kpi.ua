import { ThesisTopicState, ThesisWorkSummary } from '@/types/models/thesis';

const READY_TOPIC_STATES: readonly ThesisTopicState[] = ['Agreed', 'Ordered'];

/** Whether the topic can go into the submission and an order. */
export const isTopicReady = (work: ThesisWorkSummary) => READY_TOPIC_STATES.includes(work.topic.state);
