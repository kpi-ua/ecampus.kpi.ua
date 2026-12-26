import { getTranslations } from 'next-intl/server';

import { DeputyDeanSheetMark } from '@/app/[locale]/(private)/module/dean-deputy/types';
import { groupSheetMarks } from '@/app/[locale]/(private)/module/dean-deputy/utils/group-sheet-marks';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';

import { DeputyDeanView } from '../constants';
import { getDeputyDeanReportPath } from '../utils/report-path';
import { DeputyDeanExport } from './dean-deputy-export';
import { DeputyDeanPageLayout } from './dean-deputy-page-layout';
import { DeputyDeanReportHeader } from './dean-deputy-report-header';
interface Props {
  monitoringId: number;
  marks: DeputyDeanSheetMark[];
  groupId: number;
  departmentId: number;
  disciplineId: number;
  employeeId?: number;
}
export const DeputyDeanSheetMarksTable = async ({
  monitoringId,
  marks,
  groupId,
  departmentId,
  disciplineId,
  employeeId,
}: Props) => {
  const t = await getTranslations('private.dean-deputy');
  const { rows, assessments, columns } = groupSheetMarks(marks);
  const headers = [t('columns.student'), ...columns, t('total')];
  const parent = { view: DeputyDeanView.Sheets, departmentId, groupId, disciplineId, employeeId } as const;
  return (
    <DeputyDeanPageLayout
      pageTitle={t('views.sheet')}
      breadcrumb={[getDeputyDeanReportPath(parent), t('views.sheets')]}
    >
      <DeputyDeanReportHeader parent={parent} title={marks[0]?.sheetName || t('views.sheet')}>
        <DeputyDeanExport query={{ report: 'marks', monitoringId }} disabled={!rows.length} />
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
    </DeputyDeanPageLayout>
  );
};
