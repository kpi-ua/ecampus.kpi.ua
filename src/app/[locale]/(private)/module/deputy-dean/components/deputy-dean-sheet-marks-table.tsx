import { getTranslations } from 'next-intl/server';

import { DeputyDeanSheetMark } from '@/app/[locale]/(private)/module/deputy-dean/types';
import { groupSheetMarks } from '@/app/[locale]/(private)/module/deputy-dean/utils/group-sheet-marks';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';

import { DeputyDeanView } from '../constants';
import { getDeputyDeanReportPath } from '../utils/report-path';
import { DeputyDeanExport } from './deputy-dean-export';
import { DeputyDeanReportHeader } from './deputy-dean-report-header';
import { DeputyDeanTabs } from './deputy-dean-tabs';
interface Props {
  marks: DeputyDeanSheetMark[];
  groupId: number;
  departmentId: number;
  disciplineId: number;
  employeeId?: number;
}
export const DeputyDeanSheetMarksTable = async ({ marks, groupId, departmentId, disciplineId, employeeId }: Props) => {
  const t = await getTranslations('private.deputy-dean');
  const { students, assessments } = groupSheetMarks(marks);

  const rows = students.map((student) => {
    const values = assessments.map((a) => student.marks[a.key] ?? null);
    const total = values.some((value) => value !== null)
      ? values.reduce<number>((sum, value) => sum + (value ?? 0), 0)
      : null;
    return { ...student, values, total };
  });
  const headers = [
    t('columns.student'),
    ...assessments.map((a) => (a.date ? formatDate(a.date) : (a.description ?? EMPTY_VALUE))),
    t('total'),
  ];
  const parent = { view: DeputyDeanView.Sheets, departmentId, groupId, disciplineId, employeeId } as const;
  return (
    <DeputyDeanTabs pageTitle={t('views.sheet')} breadcrumb={[getDeputyDeanReportPath(parent), t('views.sheets')]}>
      <DeputyDeanReportHeader parent={parent} title={marks[0]?.sheetName || t('views.sheet')}>
        <DeputyDeanExport
          name="marks"
          rows={[headers, ...rows.map((row) => [row.student, ...row.values, row.total])]}
        />
      </DeputyDeanReportHeader>
      <Table>
        <TableHeader>
          <TableRow>
            {headers.map((header, index) => (
              <TableHead key={index} title={assessments[index - 1]?.description ?? undefined}>
                {header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.studentId}>
              <TableCell>
                <Link
                  className="text-basic-blue underline"
                  href={getDeputyDeanReportPath({ view: DeputyDeanView.Results, groupId, studentId: row.studentId })}
                >
                  {row.student}
                </Link>
              </TableCell>
              {row.values.map((value, i) => (
                <TableCell key={assessments[i].key}>{value ?? EMPTY_VALUE}</TableCell>
              ))}
              <TableCell className="font-semibold">{row.total ?? EMPTY_VALUE}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Show when={!rows.some((row) => row.total !== null)}>
        <Paragraph className="my-0 py-8 text-center text-sm text-muted-foreground">{t('noMarks')}</Paragraph>
      </Show>
    </DeputyDeanTabs>
  );
};
