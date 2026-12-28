import { z } from 'zod';

import {
  THESIS_ASSIGNMENT_STATES,
  THESIS_TOPIC_STATES,
  ThesisAssignmentEventValue,
  ThesisTopicEventValue,
} from '@/types/models/thesis';

const nullableText = z.string().nullable().default(null);

const topicEventSchema = z.object({
  state: z.enum(THESIS_TOPIC_STATES),
  uk: nullableText,
  en: nullableText,
  orderNumber: nullableText,
  orderDate: nullableText,
});

const assignmentEventSchema = z.object({
  state: z.enum(THESIS_ASSIGNMENT_STATES),
  supervisorId: z.number().nullable().default(null),
  supervisorName: z.string().optional(),
  byDepartment: z.boolean().optional(),
});

const parseJson = (value: string): unknown => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

/** null: there is no value, or it is not one of a topic. */
export const parseTopicEvent = (value: string | null): ThesisTopicEventValue | null =>
  value ? (topicEventSchema.safeParse(parseJson(value)).data ?? null) : null;

/** null: there is no value, or it is not one of an assignment. */
export const parseAssignmentEvent = (value: string | null): ThesisAssignmentEventValue | null =>
  value ? (assignmentEventSchema.safeParse(parseJson(value)).data ?? null) : null;
