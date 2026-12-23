import { K7OtherEducationalActivity } from '@/types/models/k7-form';

import { EDUCATION_LEVEL_TRANSLATION_KEYS, MASTER_PROGRAM_TRANSLATION_KEYS } from '../constants';

export const getEducationLevelKey = ({
  educationLevel,
  masterProgramType,
}: Pick<K7OtherEducationalActivity, 'educationLevel' | 'masterProgramType'>) => {
  if (masterProgramType) {
    return MASTER_PROGRAM_TRANSLATION_KEYS[masterProgramType];
  }

  return educationLevel ? EDUCATION_LEVEL_TRANSLATION_KEYS[educationLevel] : 'other';
};
