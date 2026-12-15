import { getTranslations } from 'next-intl/server';

import { getDeputyDeanOtherDepartmentStatistics } from '@/actions/deputy-dean.actions';
import { DeputyDeanCount } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-count';
import { DeputyDeanExport } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-export';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-report-header';
import { DeputyDeanSemesterFilter } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-semester-filter';
import { DeputyDeanTabs } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-tabs';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/deputy-dean/constants';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/deputy-dean/utils/report-path';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2, Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
const INTL_NAMESPACE = 'private.deputy-dean';
export const dynamic = 'force-dynamic';
interface Props {
  searchParams: Promise<{ semester?: string }>;
  params: Promise<{ locale: string; departmentId: string }>;
}
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('navigation.outwardStatistics') };
}
export default async function MonitoringPage({ params, searchParams }: Props) {
  const route = await params;
  const departmentId = Number(route.departmentId);
  const t = await getTranslations(INTL_NAMESPACE);
  const [allItems, { semester }] = await Promise.all([
    getDeputyDeanOtherDepartmentStatistics(departmentId),
    searchParams,
  ]);
  const semesters = [...new Set(allItems.map((row) => row.semester))].sort((a, b) => a - b);
  const selectedSemester = semesters.find((value) => String(value) === semester);
  const items = selectedSemester === undefined ? allItems : allItems.filter((row) => row.semester === selectedSemester);
  return (
    <SubLayout
      pageTitle={t('navigation.outwardStatistics')}
      breadcrumbs={[[getDeputyDeanReportPath({ view: DeputyDeanView.Groups }), t('title')]]}
    >
      <div className="col-span-full flex w-full min-w-0 flex-col gap-4 pb-8">
        <Heading2>{t('title')}</Heading2>
        <DeputyDeanTabs section="monitoring">
          <DeputyDeanReportHeader
            parent={{ view: DeputyDeanView.MonitoringGroups }}
            title={t('navigation.outwardStatistics')}
          >
            <DeputyDeanExport
              name="statistics"
              rows={[
                [
                  t('columns.discipline'),
                  t('columns.semester'),
                  t('columns.group'),
                  t('columns.recipientDepartment'),
                  t('columns.employee'),
                  t('columns.markCount'),
                ],
                ...items.map((row) => [
                  row.discipline.name,
                  row.semester,
                  row.group.name,
                  row.recipientDepartment,
                  row.lecturers,
                  row.markCount,
                ]),
              ]}
            />
          </DeputyDeanReportHeader>
          <DeputyDeanSemesterFilter semesters={semesters} />
          <Show
            when={items.length > 0}
            fallback={
              <Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>
            }
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('columns.curriculumRow')}</TableHead>
                  <TableHead>{t('columns.semester')}</TableHead>

                  <TableHead>{t('columns.group')}</TableHead>
                  <TableHead>{t('columns.reportRecipientDepartment')}</TableHead>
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
                    <TableCell>{row.recipientDepartment}</TableCell>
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
      </div>
    </SubLayout>
  );
}
