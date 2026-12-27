import { useFormatter, useTranslations } from 'next-intl';

import { TableHead, TableRow } from '@/components/ui/table';
import { type StudyPlanCycle, type StudyPlanGroup } from '@/types/models/study-plan';

import {
  StudyPlanIdentityHeaders,
  StudyPlanTable,
  studyPlanGroupHeadingClass,
  studyPlanHourColumns,
} from './study-plan-table';

interface Props {
  cycles: StudyPlanCycle[];
  group?: StudyPlanGroup;
  semesters: number[];
}

export const StudyPlanSemesterHoursTable = ({ cycles, group, semesters }: Props) => {
  const t = useTranslations('private.rnp');
  const format = useFormatter();
  const columnCount = semesters.length * studyPlanHourColumns.length;
  const rowsByCycle = cycles.map(({ id, name, disciplineSemesterHours }) => ({
    id,
    name,
    rows: disciplineSemesterHours.map((entry) => ({
      entry,
      cells: semesters.flatMap((semester) =>
        studyPlanHourColumns.map((key) => {
          const hours = entry.hoursBySemester[semester]?.[key];
          return hours ? format.number(hours) : '—';
        }),
      ),
    })),
  }));

  return (
    <StudyPlanTable cycles={rowsByCycle} columnCount={columnCount}>
      <TableRow>
        <StudyPlanIdentityHeaders rowSpan={3} />
        <TableHead scope="colgroup" colSpan={columnCount} className={studyPlanGroupHeadingClass}>
          <span>
            {group?.course ? t('headers.course', { course: group.course }) : t('headers.semesterHours')}
            {group && <span className="block">{group.name}</span>}
          </span>
        </TableHead>
      </TableRow>
      <TableRow>
        {semesters.map((semester) => (
          <TableHead
            key={semester}
            scope="colgroup"
            colSpan={studyPlanHourColumns.length}
            className={studyPlanGroupHeadingClass}
          >
            <span>
              {t('headers.semester', { semester })}
              <span className="block normal-case">{t('headers.semesterWeeks')}</span>
            </span>
          </TableHead>
        ))}
      </TableRow>
      <TableRow>
        {semesters.flatMap((semester) =>
          studyPlanHourColumns.map((key) => (
            <TableHead key={`${semester}-${key}`} scope="col">
              {t(`columns.${key}`)}
            </TableHead>
          )),
        )}
      </TableRow>
    </StudyPlanTable>
  );
};
