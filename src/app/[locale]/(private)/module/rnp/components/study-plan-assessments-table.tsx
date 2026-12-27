import { useFormatter, useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { TableHead, TableRow } from '@/components/ui/table';
import { type StudyPlanCycle } from '@/types/models/study-plan';

import { ASSESSMENT_COLUMNS, GROUP_HEADING_CLASS } from '../constants';
import { getAssessmentRows } from '../utils';
import { StudyPlanIdentityHeaders } from './study-plan-identity-headers';
import { StudyPlanTable } from './study-plan-table';

interface Props {
  cycles: StudyPlanCycle[];
}

export const StudyPlanAssessmentsTable = ({ cycles }: Props) => {
  const t = useTranslations('private.rnp');
  const format = useFormatter();
  const rowsByCycle = useMemo(
    () => getAssessmentRows(cycles, format.number, (semester) => t('differentiatedTest', { semester })),
    [cycles, format, t],
  );

  return (
    <StudyPlanTable cycles={rowsByCycle} columnCount={ASSESSMENT_COLUMNS.length}>
      <TableRow>
        <StudyPlanIdentityHeaders rowSpan={2} />
        <TableHead scope="colgroup" colSpan={ASSESSMENT_COLUMNS.length} className={GROUP_HEADING_CLASS}>
          {t('headers.assessments')}
        </TableHead>
      </TableRow>
      <TableRow>
        {ASSESSMENT_COLUMNS.map((key) => (
          <TableHead key={key} scope="col">
            {t(`columns.${key}`)}
          </TableHead>
        ))}
      </TableRow>
    </StudyPlanTable>
  );
};
