import { z } from 'zod';

import { MAX_TOPIC_LENGTH } from '../constants';

/** One wording of a topic, in either language. */
export const createTopicSchema = (messages: { required: string; tooLong: string }) =>
  z.string().trim().min(1, { message: messages.required }).max(MAX_TOPIC_LENGTH, { message: messages.tooLong });
