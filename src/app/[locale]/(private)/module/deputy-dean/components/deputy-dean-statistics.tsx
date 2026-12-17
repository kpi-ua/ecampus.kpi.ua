import { getTranslations } from 'next-intl/server';

import { DeputyDeanCount } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-count';
import { DeputyDeanExport } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-export';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-report-header';
import { DeputyDeanSemesterFilter } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-semester-filter';
import { DeputyDeanTabs } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-tabs';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/deputy-dean/constants';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';

import { type DeputyDeanDepartmentStatistics } from '../types';

interface Props {
  departmentId: number;
  allItems: DeputyDeanDepartmentStatistics[];
  semester?: string;
  outward?: boolean;
}
export const DeputyDeanStatistics = async ({ departmentId, allItems, semester, outward }: Props) => {
  const t = await getTranslations('private.deputy-dean');
  const title = t(outward ? 'navigation.outwardStatistics' : 'views.statistics');
  const semesters = [...new Set(allItems.map((row) => row.semester))].sort((a, b) => a - b);
  const selectedSemester = semesters.find((value) => String(value) === semester);
  const items = selectedSemester === undefined ? allItems : allItems.filter((row) => row.semester === selectedSemester);
  return (
    <DeputyDeanTabs pageTitle={title}>
      <DeputyDeanReportHeader parent={{ view: DeputyDeanView.MonitoringGroups }} title={title}>
        <DeputyDeanExport
          query={{ report: 'statistics', departmentId, semester: selectedSemester, outward }}
          disabled={!items.length}
        />
      </DeputyDeanReportHeader>
      <DeputyDeanSemesterFilter semesters={semesters} />
      <Show
        when={items.length > 0}
        fallback={<Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('columns.curriculumRow')}</TableHead>
              <TableHead>{t('columns.semester')}</TableHead>
              <TableHead>{t('columns.group')}</TableHead>
              <TableHead>
                {t(outward ? 'columns.reportRecipientDepartment' : 'columns.reportTeachingDepartment')}
              </TableHead>
              <TableHead>{t('columns.reportName')}</TableHead>
              <TableHead>{t('columns.reportMarkCount')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((row, index) => (
              <TableRow key={index}>
                <TableCell>{row.discipline.name}</TableCell>
                <TableCell>{row.semester}</TableCell>
                <TableCell>{row.group.name}</TableCell>
                <TableCell>{outward ? row.recipientDepartment : row.teachingDepartment.name}</TableCell>
                <TableCell>{row.lecturers}</TableCell>
                <TableCell>
                  <DeputyDeanCount value={row.markCount} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Show>
    </DeputyDeanTabs>
  );
};
