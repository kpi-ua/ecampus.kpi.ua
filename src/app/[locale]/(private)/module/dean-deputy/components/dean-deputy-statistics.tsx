import { getTranslations } from 'next-intl/server';

import { DeputyDeanCount } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-count';
import { DeputyDeanExport } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-export';
import { DeputyDeanPageLayout } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-page-layout';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-report-header';
import { DeputyDeanSemesterFilter } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-semester-filter';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';

import { type DeputyDeanDepartmentStatistics } from '../types';
import { filterStatisticsBySemester } from '../utils/filter-statistics-by-semester';

interface Props {
  departmentId: number;
  allItems: DeputyDeanDepartmentStatistics[];
  semester: number | null;
  outward?: boolean;
}

export const DeputyDeanStatistics = async ({ departmentId, allItems, semester, outward }: Props) => {
  const t = await getTranslations('private.dean-deputy');
  const title = t(outward ? 'navigation.outwardStatistics' : 'views.statistics');
  const { semesters, selectedSemester, rows: filteredStatistics } = filterStatisticsBySemester(allItems, semester);

  return (
    <DeputyDeanPageLayout pageTitle={title}>
      <DeputyDeanReportHeader parent={{ view: DeputyDeanView.MonitoringGroups }} title={title}>
        <DeputyDeanExport
          query={{ report: 'statistics', departmentId, semester: selectedSemester ?? undefined, outward }}
          disabled={!filteredStatistics.length}
        />
      </DeputyDeanReportHeader>
      <DeputyDeanSemesterFilter semesters={semesters} selectedSemester={selectedSemester} />
      <Show
        when={filteredStatistics.length > 0}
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
            {filteredStatistics.map((row, index) => (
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
    </DeputyDeanPageLayout>
  );
};
