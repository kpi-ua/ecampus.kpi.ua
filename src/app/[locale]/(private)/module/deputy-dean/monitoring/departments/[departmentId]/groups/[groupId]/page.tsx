import { getTranslations } from 'next-intl/server';

import { getDeputyDeanGroupDisciplines } from '@/actions/deputy-dean.actions';
import { DeputyDeanCount } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-count';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-report-header';
import { DeputyDeanTabs } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-tabs';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/deputy-dean/constants';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/deputy-dean/utils/report-path';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2, Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { Link } from '@/i18n/routing';
const INTL_NAMESPACE = 'private.deputy-dean';
export const dynamic = 'force-dynamic';
interface Props {
  params: Promise<{ locale: string; departmentId: string; groupId: string }>;
}
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('navigation.group') };
}
export default async function MonitoringPage({ params }: Props) {
  const route = await params;
  const departmentId = Number(route.departmentId);
  const groupId = Number(route.groupId);
  const t = await getTranslations(INTL_NAMESPACE);
  const items = await getDeputyDeanGroupDisciplines(groupId);
  return (
    <SubLayout
      pageTitle={t('navigation.group')}
      breadcrumbs={[
        [getDeputyDeanReportPath({ view: DeputyDeanView.Groups }), t('title')],
        [getDeputyDeanReportPath({ view: DeputyDeanView.DepartmentGroups, departmentId }), t('navigation.groups')],
      ]}
    >
      <div className="col-span-full flex w-full min-w-0 flex-col gap-4 pb-8">
        <Heading2>{t('title')}</Heading2>
        <DeputyDeanTabs section="monitoring">
          <DeputyDeanReportHeader
            parent={{ view: DeputyDeanView.DepartmentGroups, departmentId }}
            title={[t('navigation.group'), items[0]?.group.name].filter(Boolean).join(' · ')}
          />
          <Show
            when={items.length > 0}
            fallback={
              <Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>
            }
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('columns.course')}</TableHead>
                  <TableHead>{t('columns.group')}</TableHead>
                  <TableHead>{t('columns.reportModule')}</TableHead>
                  <TableHead>{t('columns.teachingDepartment')}</TableHead>
                  <TableHead>{t('columns.sheetCount')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell className="whitespace-pre-wrap">{row.course}</TableCell>
                    <TableCell className="whitespace-pre-wrap">{row.group.name}</TableCell>
                    <TableCell className="whitespace-pre-wrap">
                      <Link
                        className="text-basic-blue underline"
                        href={getDeputyDeanReportPath({
                          view: DeputyDeanView.Sheets,
                          departmentId,
                          groupId: row.group.id,
                          disciplineId: row.discipline.id,
                        })}
                      >
                        {row.discipline.name}
                      </Link>
                    </TableCell>
                    <TableCell className="whitespace-pre-wrap">{row.teachingDepartment}</TableCell>
                    <TableCell className="whitespace-pre-wrap">
                      <DeputyDeanCount value={row.sheetCount} />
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
