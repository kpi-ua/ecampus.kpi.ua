'use client';

import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { DeputyDeanCount } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-count';
import {
  DeputyDeanCourseIndicators,
  DeputyDeanDepartment,
  DeputyDeanDepartmentIndicators,
} from '@/app/[locale]/(private)/module/dean-deputy/types';
import { Heading3, Paragraph } from '@/components/typography';
import { FilterSelect } from '@/components/ui/filter-select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EducationLevel } from '@/types/enums/education-level';

const SUMMARY_METRICS = ['groupCount', 'moduleCount', 'sheetCount', 'filledSheetCount'] as const;
const COURSE_LEVELS = [
  { educationLevel: EducationLevel.Bachelor, label: 'summary.bachelor', count: 4 },
  { educationLevel: EducationLevel.Master, label: 'summary.master', count: 2 },
  { educationLevel: EducationLevel.DoctorOfPhilosophy, label: 'summary.phd', count: 2 },
] as const;

const COURSE_COLUMNS = COURSE_LEVELS.flatMap(({ educationLevel, count }) =>
  Array.from({ length: count }, (_, index) => ({
    key: `${educationLevel}-${index + 1}`,
    educationLevel,
    course: index + 1,
  })),
);

interface Props {
  departments: DeputyDeanDepartment[];
  indicators: DeputyDeanDepartmentIndicators[];
}

export const DeputyDeanSummary = ({ departments, indicators }: Props) => {
  const t = useTranslations('private.dean-deputy');
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);

  const departmentOptions = useMemo(
    () => departments.map(({ id, name }) => ({ value: id, label: name.trim() })),
    [departments],
  );
  const departmentId = departments.find(({ id }) => id === selectedDepartmentId)?.id ?? departments[0]?.id ?? null;
  const departmentIndicators = indicators.find((item) => item.department.id === departmentId);

  const renderIndicators = (courseIndicators: DeputyDeanCourseIndicators[], title: string) => {
    const columns = COURSE_COLUMNS.map(({ key, educationLevel, course }) => ({
      key,
      course,
      values: courseIndicators.find((item) => item.educationLevel === educationLevel && item.course === course),
    }));

    return (
      <section className="flex min-w-0 flex-col gap-3">
        <Heading3 className="text-base leading-6 lg:text-base lg:leading-6">{title}</Heading3>

        <Table className="min-w-[880px] table-fixed [&_td]:h-14 [&_td]:py-2 [&_th]:h-10">
          <TableHeader>
            <TableRow>
              <TableHead rowSpan={2} className="w-[32%]">
                {t('summary.indicator')}
              </TableHead>
              {COURSE_LEVELS.map((level) => (
                <TableHead key={level.educationLevel} colSpan={level.count} className="[&>span]:justify-center">
                  {t(level.label)}
                </TableHead>
              ))}
            </TableRow>
            <TableRow>
              {columns.map(({ key, course }) => (
                <TableHead key={key} className="[&>span]:justify-center">
                  {course}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {SUMMARY_METRICS.map((metric) => (
              <TableRow key={metric}>
                <TableCell>{t(`summary.${metric}`)}</TableCell>
                {columns.map(({ key, values }) => (
                  <TableCell key={key} className="text-center tabular-nums">
                    <DeputyDeanCount value={values?.[metric] ?? 0} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    );
  };

  return (
    <>
      <FilterSelect
        className="max-w-md"
        label={t('columns.department')}
        value={departmentId}
        options={departmentOptions}
        onChange={setSelectedDepartmentId}
      />
      {departmentIndicators ? (
        <>
          {renderIndicators(departmentIndicators.curriculum, t('summary.curriculum'))}
          {renderIndicators(departmentIndicators.outwardTeaching, t('summary.outwardTeaching'))}
        </>
      ) : (
        <Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>
      )}
    </>
  );
};
