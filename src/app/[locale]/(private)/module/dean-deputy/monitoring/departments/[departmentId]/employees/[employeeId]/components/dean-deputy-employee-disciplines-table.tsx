import { getTranslations } from 'next-intl/server';

import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';
import { DeputyDeanEmployeeDiscipline } from '@/app/[locale]/(private)/module/dean-deputy/types';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/dean-deputy/utils/report-path';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { Link } from '@/i18n/routing';

interface Props {
  disciplines: DeputyDeanEmployeeDiscipline[];
  departmentId: number;
}
export const DeputyDeanEmployeeDisciplinesTable = async ({ disciplines, departmentId }: Props) => {
  const t = await getTranslations('private.dean-deputy');

  return (
    <Show
      when={disciplines.length > 0}
      fallback={<Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>}
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('columns.group')}</TableHead>
            <TableHead>{t('columns.reportName')}</TableHead>
            <TableHead>{t('columns.discipline')}</TableHead>
            <TableHead>{t('columns.teachingTypes')}</TableHead>
            <TableHead>{t('views.sheets')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {disciplines.map((row, index) => (
            <TableRow key={index}>
              <TableCell className="whitespace-pre-wrap">{row.group.name}</TableCell>
              <TableCell className="whitespace-pre-wrap">{row.employee.name}</TableCell>
              <TableCell className="whitespace-pre-wrap">{row.discipline.name}</TableCell>
              <TableCell className="whitespace-pre-wrap">{row.teachingTypes?.split(',').join('\n')}</TableCell>
              <TableCell className="whitespace-nowrap">
                <Link
                  className="text-basic-blue underline"
                  href={getDeputyDeanReportPath({
                    view: DeputyDeanView.Sheets,
                    departmentId,
                    employeeId: row.employee.id,
                    groupId: row.group.id,
                    disciplineId: row.discipline.id,
                  })}
                >
                  {t('sheetCount', { count: row.sheetCount })}
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Show>
  );
};
