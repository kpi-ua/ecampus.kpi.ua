import { ThesisDefence, ThesisDefenceDay } from '@/types/models/thesis';

/** Whether the place in the queue is on that day of that board. */
export const isDefenceOn = (defence: ThesisDefence | null, day: ThesisDefenceDay): defence is ThesisDefence =>
  defence?.boardId === day.boardId && defence.date === day.date;
