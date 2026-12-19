import { ThesisAssignmentState, ThesisTopicState } from '@/types/models/thesis';

/** The values of a `topic` event of the work's history. */
export interface TopicEventValue {
  state: ThesisTopicState;
  uk: string | null;
  en: string | null;
  orderNumber: string | null;
  orderDate: string | null;
}

/** The values of an `assignment` event; `supervisorName` is added by the API when it reads the history. */
export interface AssignmentEventValue {
  state: ThesisAssignmentState;
  supervisorId: number | null;
  supervisorName?: string;
  byDepartment?: boolean;
}

export const parseEventValue = <T>(value: string | null): T | null => {
  if (!value) {
    return null;
  }
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
};
