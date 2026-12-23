import { type getTranslations } from 'next-intl/server';

import { getEducationLevelLabel } from '@/lib/education-level.utils';
import { type DeansOfficeReportRow } from '@/types/models/deans-office';

import { REPORT_COLUMNS } from '../constants';

export const getReportCells = (
  row: DeansOfficeReportRow,
  tEnums: Awaited<ReturnType<typeof getTranslations<'global.enums'>>>,
) =>
  REPORT_COLUMNS.map(([key]) => ({
    key,
    value: key === 'educationLevel' ? getEducationLevelLabel(tEnums, row) : row[key],
  }));
