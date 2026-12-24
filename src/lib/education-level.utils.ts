import { type getTranslations } from 'next-intl/server';

import { EMPTY_VALUE } from '@/lib/constants/common';
import { type EducationLevel } from '@/types/enums/education-level';
import { type MasterProgramType } from '@/types/enums/master-program-type';

interface EducationLevelFields {
  educationLevel: EducationLevel | null;
  masterProgramType: MasterProgramType | null;
}

export const getEducationLevelLabel = (
  t: Awaited<ReturnType<typeof getTranslations<'global.enums'>>>,
  { educationLevel, masterProgramType }: EducationLevelFields,
) => {
  if (masterProgramType) {
    return t(`master-program-type.${masterProgramType}`);
  }

  return educationLevel ? t(`education-level.${educationLevel}`) : EMPTY_VALUE;
};
