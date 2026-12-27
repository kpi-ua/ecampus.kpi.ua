import { useFormatter, useTranslations } from 'next-intl';

import { TableHead, TableRow } from '@/components/ui/table';
import { type StudyPlanCycle } from '@/types/models/study-plan';

import {
  StudyPlanIdentityHeaders,
  StudyPlanTable,
  studyPlanGroupHeadingClass,
  studyPlanHourColumns,
} from './study-plan-table';

interface Props {
  cycles: StudyPlanCycle[];
}

const columns = ['credits', 'totalHours', ...studyPlanHourColumns] as const;

export const StudyPlanWorkloadTable = ({ cycles }: Props) => {
  const t = useTranslations('private.rnp');
  const format = useFormatter();
  const rowsByCycle = cycles.map(({ id, name, moduleWorkloads }) => ({
    id,
    name,
    rows: moduleWorkloads.map((entry) => ({
      entry,
      cells: [...columns, 'independentWork' as const].map((key) => {
        const hours = entry.workload[key];
        return hours ? format.number(hours) : '—';
      }),
    })),
  }));

  return (
    <StudyPlanTable cycles={rowsByCycle} columnCount={columns.length + 1}>
      <TableRow>
        <StudyPlanIdentityHeaders rowSpan={2} />
        <TableHead scope="colgroup" colSpan={2} className={studyPlanGroupHeadingClass}>
          {t('headers.workload')}
        </TableHead>
        <TableHead scope="colgroup" colSpan={studyPlanHourColumns.length} className={studyPlanGroupHeadingClass}>
          {t('headers.classroom')}
        </TableHead>
        <TableHead scope="col" rowSpan={2}>
          {t('columns.independentWork')}
        </TableHead>
      </TableRow>
      <TableRow>
        {columns.map((key) => (
          <TableHead key={key} scope="col">
            {t(`columns.${key}`)}
          </TableHead>
        ))}
      </TableRow>
    </StudyPlanTable>
  );
};
