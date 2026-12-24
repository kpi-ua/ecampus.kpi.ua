import { type getTranslations } from 'next-intl/server';

import { getEducationLevelLabel } from '@/lib/education-level.utils';
import { EducationLevel } from '@/types/enums/education-level';
import { MasterProgramType } from '@/types/enums/master-program-type';
import { type DeansOfficeReportRow } from '@/types/models/deans-office';

import { REPORT_COLUMNS } from '../constants';

const educationLevels: Partial<Record<string, EducationLevel>> = {
  ...EducationLevel,
  Бакалавр: EducationLevel.Bachelor,
  Магістр: EducationLevel.Master,
  'Доктор філософії': EducationLevel.DoctorOfPhilosophy,
};

const masterPrograms: Partial<Record<string, MasterProgramType>> = {
  ...MasterProgramType,
  'Магістр професійний': MasterProgramType.Professional,
  'Магістр науковий': MasterProgramType.Scientific,
};

export const getReportCells = (
  row: DeansOfficeReportRow,
  tEnums: Awaited<ReturnType<typeof getTranslations<'global.enums'>>>,
) => {
  const { educationLevel, masterProgramType } = row;
  const level = educationLevel?.trim() ?? '';
  const program = masterProgramType?.trim() ?? '';
  const label = getEducationLevelLabel(tEnums, {
    educationLevel: educationLevels[level] ?? null,
    masterProgramType: masterPrograms[program] ?? masterPrograms[level] ?? null,
  });

  return REPORT_COLUMNS.map(([key]) => ({
    key,
    value: key === 'educationLevel' ? label : row[key],
  }));
};
