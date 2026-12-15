import { getTranslations } from 'next-intl/server';

import { getDeputyDeanSheets } from '@/actions/deputy-dean.actions';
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
  params: Promise<{ locale: string; departmentId: string; groupId: string; disciplineId: string }>;
}
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('views.sheets') };
}
export default async function MonitoringPage({ params }: Props) {
  const route = await params;
  const departmentId = Number(route.departmentId);
  const groupId = Number(route.groupId);
  const disciplineId = Number(route.disciplineId);
  const t = await getTranslations(INTL_NAMESPACE);
  const items = await getDeputyDeanSheets(groupId, disciplineId);
  return (
    <SubLayout
      pageTitle={t('views.sheets')}
      breadcrumbs={[
        [getDeputyDeanReportPath({ view: DeputyDeanView.Groups }), t('title')],
        [getDeputyDeanReportPath({ view: DeputyDeanView.GroupLoad, departmentId, groupId }), t('navigation.group')],
      ]}
    >
      <div className="col-span-full flex w-full min-w-0 flex-col gap-4 pb-8">
        <Heading2>{t('title')}</Heading2>
        <DeputyDeanTabs section="monitoring">
          <DeputyDeanReportHeader
            parent={{ view: DeputyDeanView.GroupLoad, departmentId, groupId }}
            title={[t('views.sheets'), items[0]?.discipline.name, items[0]?.group.name].filter(Boolean).join(' · ')}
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
                  <TableHead>{t('columns.sheetName')}</TableHead>
                  <TableHead>{t('columns.assessmentCount')}</TableHead>
                  <TableHead>{t('columns.markCount')}</TableHead>
                  <TableHead>{t('columns.employee')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell className="whitespace-pre-wrap">{row.course}</TableCell>
                    <TableCell className="whitespace-pre-wrap">{row.group.name}</TableCell>
                    <TableCell className="whitespace-pre-wrap">{row.discipline.name}</TableCell>
                    <TableCell className="whitespace-pre-wrap">
                      <Link
                        className="text-basic-blue underline"
                        href={getDeputyDeanReportPath({
                          view: DeputyDeanView.Sheet,
                          departmentId,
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
        </DeputyDeanTabs>
      </div>
    </SubLayout>
  );
}
