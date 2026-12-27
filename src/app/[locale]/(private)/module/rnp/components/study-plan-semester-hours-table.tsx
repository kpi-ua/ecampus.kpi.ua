import { useFormatter, useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { TableHead, TableRow } from '@/components/ui/table';
import { type StudyPlanCycle, type StudyPlanGroup } from '@/types/models/study-plan';

import { HOUR_COLUMNS, GROUP_HEADING_CLASS } from '../constants';
import { getSemesterHoursRows } from '../utils';
import { StudyPlanIdentityHeaders } from './study-plan-identity-headers';
import { StudyPlanTable } from './study-plan-table';

interface Props {
  cycles: StudyPlanCycle[];
  group?: StudyPlanGroup;
  semesters: number[];
}

export const StudyPlanSemesterHoursTable = ({ cycles, group, semesters }: Props) => {
  const t = useTranslations('private.rnp');
  const format = useFormatter();
  const columnCount = semesters.length * HOUR_COLUMNS.length;
  const rowsByCycle = useMemo(
    () => getSemesterHoursRows(cycles, semesters, format.number),
    [cycles, semesters, format],
  );

  return (
    <StudyPlanTable cycles={rowsByCycle} columnCount={columnCount}>
      <TableRow>
        <StudyPlanIdentityHeaders rowSpan={3} />
        <TableHead scope="colgroup" colSpan={columnCount} className={GROUP_HEADING_CLASS}>
          {group?.course ? t('headers.course', { course: group.course }) : t('headers.semesterHours')}
        </TableHead>
      </TableRow>
      <TableRow>
        {semesters.map((semester) => (
          <TableHead key={semester} scope="colgroup" colSpan={HOUR_COLUMNS.length} className={GROUP_HEADING_CLASS}>
            <span>
              {t('headers.semester', { semester })}
              <span className="block normal-case">{t('headers.semesterWeeks')}</span>
            </span>
          </TableHead>
        ))}
      </TableRow>
      <TableRow>
        {semesters.flatMap((semester) =>
          HOUR_COLUMNS.map((key) => (
            <TableHead key={`${semester}-${key}`} scope="col">
              {t(`columns.${key}`)}
            </TableHead>
          )),
        )}
      </TableRow>
    </StudyPlanTable>
  );
};
