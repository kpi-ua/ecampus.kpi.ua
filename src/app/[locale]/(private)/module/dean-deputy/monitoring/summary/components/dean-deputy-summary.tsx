'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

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

const metrics = ['groupCount', 'moduleCount', 'sheetCount', 'filledSheetCount'] as const;
const courses = [
  { educationLevel: EducationLevel.Bachelor, label: 'summary.bachelor', count: 4 },
  { educationLevel: EducationLevel.Master, label: 'summary.master', count: 2 },
  { educationLevel: EducationLevel.DoctorOfPhilosophy, label: 'summary.phd', count: 2 },
] as const;

interface Props {
  departments: DeputyDeanDepartment[];
  indicators: DeputyDeanDepartmentIndicators[];
}

export const DeputyDeanSummary = ({ departments, indicators }: Props) => {
  const t = useTranslations('private.dean-deputy');
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);
  const departmentId = departments.find(({ id }) => id === selectedDepartmentId)?.id ?? departments[0]?.id ?? null;
  const department = indicators.find((item) => item.department.id === departmentId);

  const renderIndicators = (indicators: DeputyDeanCourseIndicators[], title: string) => (
    <section className="flex min-w-0 flex-col gap-3">
      <Heading3 className="text-base leading-6 lg:text-base lg:leading-6">{title}</Heading3>

      <Table className="min-w-[880px] table-fixed [&_td]:h-14 [&_td]:py-2 [&_th]:h-10">
        <TableHeader>
          <TableRow>
            <TableHead rowSpan={2} className="w-[32%]">
              {t('summary.indicator')}
            </TableHead>
            {courses.map((level) => (
              <TableHead key={level.educationLevel} colSpan={level.count} className="[&>span]:justify-center">
                {t(level.label)}
              </TableHead>
            ))}
          </TableRow>
          <TableRow>
            {courses.flatMap((level) =>
              Array.from({ length: level.count }, (_, index) => (
                <TableHead key={`${level.educationLevel}-${index}`} className="[&>span]:justify-center">
                  {index + 1}
                </TableHead>
              )),
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {metrics.map((metric) => (
            <TableRow key={metric}>
              <TableCell>{t(`summary.${metric}`)}</TableCell>
              {courses.flatMap((level) =>
                Array.from({ length: level.count }, (_, index) => (
                  <TableCell key={`${level.educationLevel}-${index}`} className="text-center tabular-nums">
                    <DeputyDeanCount
                      value={
                        indicators.find(
                          (item) => item.educationLevel === level.educationLevel && item.course === index + 1,
                        )?.[metric] ?? 0
                      }
                    />
                  </TableCell>
                )),
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );

  return (
    <>
      <FilterSelect
        className="max-w-md"
        label={t('columns.department')}
        value={departmentId}
        options={departments.map(({ id, name }) => ({ value: id, label: name.trim() }))}
        onChange={setSelectedDepartmentId}
      />
      {department ? (
        <>
          {renderIndicators(department.curriculum, t('summary.curriculum'))}
          {renderIndicators(department.outwardTeaching, t('summary.outwardTeaching'))}
        </>
      ) : (
        <Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>
      )}
    </>
  );
};
