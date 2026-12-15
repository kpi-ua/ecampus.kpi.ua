import { getTranslations } from 'next-intl/server';

import { DeputyDeanCount } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-count';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/deputy-dean/constants';
import { DeputyDeanMonitoringSheet } from '@/app/[locale]/(private)/module/deputy-dean/types';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/deputy-dean/utils/report-path';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { Link } from '@/i18n/routing';

interface Props {
  sheets: DeputyDeanMonitoringSheet[];
  departmentId: number;
  employeeId: number;
}
export const DeputyDeanEmployeeSheetsTable = async ({ sheets, departmentId, employeeId }: Props) => {
  const t = await getTranslations('private.deputy-dean');

  return (
    <Show
      when={sheets.length > 0}
      fallback={<Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>}
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('columns.course')}</TableHead>
            <TableHead>{t('columns.group')}</TableHead>
            <TableHead>{t('columns.reportModule')}</TableHead>
            <TableHead>{t('columns.sheetName')}</TableHead>
            <TableHead>{t('columns.assessmentCount')}</TableHead>
            <TableHead>{t('columns.markCount')}</TableHead>
            <TableHead>{t('columns.employee')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sheets.map((row) => (
            <TableRow key={row.employeeSheetId}>
              <TableCell className="whitespace-pre-wrap">{row.course}</TableCell>
              <TableCell className="whitespace-pre-wrap">{row.group.name}</TableCell>
              <TableCell className="whitespace-pre-wrap">{row.discipline.name}</TableCell>
              <TableCell className="whitespace-pre-wrap">
                <Link
                  className="text-basic-blue underline"
                  href={getDeputyDeanReportPath({
                    view: DeputyDeanView.Sheet,
                    departmentId,
                    employeeId,
                    groupId: row.group.id,
                    disciplineId: row.discipline.id,
                    monitoringId: row.sheetId,
                  })}
                >
                  {row.name}
                </Link>
              </TableCell>
              <TableCell className="whitespace-pre-wrap">{row.assessmentCount}</TableCell>
              <TableCell className="whitespace-pre-wrap">
                <DeputyDeanCount value={row.markCount} />
              </TableCell>
              <TableCell className="whitespace-pre-wrap">{row.employee.name}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Show>
  );
};
