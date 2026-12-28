import { getTranslations } from 'next-intl/server';

import { DeputyDeanCount } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-count';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';
import { DeputyDeanMonitoringGroup } from '@/app/[locale]/(private)/module/dean-deputy/types';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/dean-deputy/utils/report-path';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { Link } from '@/i18n/routing';

interface Props {
  groups: DeputyDeanMonitoringGroup[];
  departmentId: number;
}
export const DeputyDeanMonitoringGroupsTable = async ({ groups, departmentId }: Props) => {
  const t = await getTranslations('private.dean-deputy');

  return (
    <Show
      when={groups.length > 0}
      fallback={<Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>}
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('columns.course')}</TableHead>
            <TableHead>{t('columns.group')}</TableHead>
            <TableHead>{t('columns.disciplineCount')}</TableHead>
            <TableHead>{t('columns.sheetCount')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {groups.map((row, index) => (
            <TableRow key={index}>
              <TableCell className="whitespace-pre-wrap">{row.course}</TableCell>
              <TableCell className="whitespace-pre-wrap">
                <Link
                  className="text-basic-blue underline"
                  href={getDeputyDeanReportPath({
                    view: DeputyDeanView.GroupLoad,
                    departmentId,
                    groupId: row.group.id,
                  })}
                >
                  {row.group.name}
                </Link>
              </TableCell>
              <TableCell className="whitespace-pre-wrap">
                <DeputyDeanCount value={row.disciplineCount} />
              </TableCell>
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
