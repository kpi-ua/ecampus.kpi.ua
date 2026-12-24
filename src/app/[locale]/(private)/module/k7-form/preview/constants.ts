import { EducationLevel } from '@/types/enums/education-level';
import { MasterProgramType } from '@/types/enums/master-program-type';
import { K7_EMPLOYEE_CATEGORY, K7EmployeeCategory, K7LegacyEducationLevel } from '@/types/models/k7-form';

type EmployeeCategoryTranslationKey = 'npp' | 'pp';

// The K-7 form is only issued to these two categories; the API refuses to report the others, so
// they have no wording of their own here.
export const EMPLOYEE_CATEGORY_TRANSLATION_KEYS: Partial<Record<K7EmployeeCategory, EmployeeCategoryTranslationKey>> = {
  [K7_EMPLOYEE_CATEGORY.ScientificPedagogical]: 'npp',
  [K7_EMPLOYEE_CATEGORY.Pedagogical]: 'pp',
};

type EducationLevelTranslationKey = 'bachelor' | 'master' | 'masterProfessional' | 'masterScientific' | 'phd' | 'other';

export const MASTER_PROGRAM_TRANSLATION_KEYS: Record<MasterProgramType, EducationLevelTranslationKey> = {
  [MasterProgramType.Professional]: 'masterProfessional',
  [MasterProgramType.Scientific]: 'masterScientific',
};

export const EDUCATION_LEVEL_TRANSLATION_KEYS: Record<
  EducationLevel | K7LegacyEducationLevel,
  EducationLevelTranslationKey
> = {
  [EducationLevel.Bachelor]: 'bachelor',
  [EducationLevel.Master]: 'master',
  [EducationLevel.DoctorOfPhilosophy]: 'phd',
  MasterProfessional: 'masterProfessional',
  MasterScientific: 'masterScientific',
  PhD: 'phd',
  Other: 'other',
};
