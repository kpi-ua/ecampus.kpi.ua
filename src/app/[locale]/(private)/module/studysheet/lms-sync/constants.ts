import { LmsProvider } from '@/types/models/lms-sync';

export const LMS_SYNC_PATH = '/module/studysheet/lms-sync';

export const INTL_NAMESPACE = 'private.lms-sync';

/** The last segment of the callback path, as registered in the provider's OAuth client. */
export const LMS_CALLBACK_PROVIDERS: Record<string, LmsProvider> = {
  'google-classroom': 'GoogleClassroom',
};
