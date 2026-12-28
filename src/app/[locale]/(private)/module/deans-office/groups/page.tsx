import { getTranslations } from 'next-intl/server';
import { sum } from 'radash';

import { getDeansOfficeGroupCounts } from '@/actions/deans-office.actions';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';

import { ExportButton } from '../components/export-button';
import { OfficeEmptyRow } from '../components/office-empty-row';
import { OfficeSummary } from '../components/office-summary';
import { GROUP_COLUMNS, INTL_NAMESPACE } from '../constants';
import { loadDeansOfficeOptions } from '../load-filters';

export default async function GroupsPage() {
  const [options, t] = await Promise.all([loadDeansOfficeOptions(), getTranslations(INTL_NAMESPACE)]);
  if (!options.faculties.length) {
    return <Paragraph>{t('noFaculty')}</Paragraph>;
  }
  const groupCounts = await getDeansOfficeGroupCounts();
  return (
    <>
      <OfficeSummary
        title={t('groups')}
        counts={{ groups: groupCounts.length, students: sum(groupCounts, (row) => row.studentCount) }}
      >
        {groupCounts.length > 0 && <ExportButton kind="groups" label={t('export')} />}
      </OfficeSummary>
      <Table className="[&_td]:py-[17px] [&_th]:h-10">
        <TableHeader>
          <TableRow>
            <TableHead className="w-20">#</TableHead>
            {GROUP_COLUMNS.map(([key, label]) => (
              <TableHead key={key} className="last:text-right">
                {t(label)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <Show
            when={groupCounts.length > 0}
            fallback={
              <OfficeEmptyRow colSpan={GROUP_COLUMNS.length + 1} title={t('empty')} description={t('noGroups')} />
            }
          >
            {groupCounts.map((row, index) => (
              <TableRow key={`${row.department}-${row.course}-${row.groupName}`}>
                <TableCell>{index + 1}</TableCell>
                {GROUP_COLUMNS.map(([key]) => (
                  <TableCell key={key}>{row[key]}</TableCell>
                ))}
              </TableRow>
            ))}
          </Show>
        </TableBody>
      </Table>
    </>
  );
}
