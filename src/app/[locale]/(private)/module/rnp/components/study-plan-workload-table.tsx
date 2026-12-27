import { useFormatter, useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { TableHead, TableRow } from '@/components/ui/table';
import { type StudyPlanCycle } from '@/types/models/study-plan';

import { WORKLOAD_COLUMNS, HOUR_COLUMNS, GROUP_HEADING_CLASS } from '../constants';
import { getWorkloadRows } from '../utils';
import { StudyPlanIdentityHeaders } from './study-plan-identity-headers';
import { StudyPlanTable } from './study-plan-table';

interface Props {
  cycles: StudyPlanCycle[];
}

export const StudyPlanWorkloadTable = ({ cycles }: Props) => {
  const t = useTranslations('private.rnp');
  const format = useFormatter();
  const rowsByCycle = useMemo(() => getWorkloadRows(cycles, format.number), [cycles, format]);

  return (
    <StudyPlanTable cycles={rowsByCycle} columnCount={WORKLOAD_COLUMNS.length + 1}>
      <TableRow>
        <StudyPlanIdentityHeaders rowSpan={2} />
        <TableHead scope="colgroup" colSpan={2} className={GROUP_HEADING_CLASS}>
          {t('headers.workload')}
        </TableHead>
        <TableHead scope="colgroup" colSpan={HOUR_COLUMNS.length} className={GROUP_HEADING_CLASS}>
          {t('headers.classroom')}
        </TableHead>
        <TableHead scope="col" rowSpan={2}>
          {t('columns.independentWork')}
        </TableHead>
      </TableRow>
      <TableRow>
        {WORKLOAD_COLUMNS.map((key) => (
          <TableHead key={key} scope="col">
            {t(`columns.${key}`)}
          </TableHead>
        ))}
      </TableRow>
    </StudyPlanTable>
  );
};
