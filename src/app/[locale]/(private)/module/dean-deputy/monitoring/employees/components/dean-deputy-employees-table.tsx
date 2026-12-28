import { getTranslations } from 'next-intl/server';

import { DeputyDeanCount } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-count';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';
import { DeputyDeanEmployee } from '@/app/[locale]/(private)/module/dean-deputy/types';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/dean-deputy/utils/report-path';
import { Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { Link } from '@/i18n/routing';

interface Props {
  employees: DeputyDeanEmployee[];
  departmentId: number;
}
export const DeputyDeanEmployeesTable = async ({ employees, departmentId }: Props) => {
  const t = await getTranslations('private.dean-deputy');

  return (
    <Show
      when={employees.length > 0}
      fallback={<Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>}
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('columns.department')}</TableHead>
            <TableHead>{t('columns.fullName')}</TableHead>
            <TableHead>{t('columns.reportStatus')}</TableHead>
            <TableHead>{t('columns.contractEnd')}</TableHead>
            <TableHead>{t('columns.reportSheetCount')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {employees.map((row) => (
            <TableRow key={row.employeeId}>
              <TableCell className="whitespace-pre-wrap">{row.department}</TableCell>
              <TableCell className="whitespace-pre-wrap">
                <Link
                  className="text-basic-blue underline"
                  href={getDeputyDeanReportPath({
                    view: DeputyDeanView.EmployeeLoad,
                    departmentId,
                    employeeId: row.employeeId,
                  })}
                >
                  {row.fullName}
                </Link>
              </TableCell>
              <TableCell className="whitespace-pre-wrap">
                {row.status && <Badge className="border">{row.status}</Badge>}
              </TableCell>
              <TableCell className="whitespace-pre-wrap">{row.contractEnd}</TableCell>
              <TableCell className="whitespace-pre-wrap">
                <DeputyDeanCount value={row.sheetCount} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Show>
  );
};
