import { getTranslations } from 'next-intl/server';

import { getDeputyDeanDepartments, getDeputyDeanDepartmentSummary } from '@/actions/deputy-dean.actions';
import { DeputyDeanCount } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-count';
import { DeputyDeanDepartmentFilter } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-department-filter';
import { DeputyDeanMonitoringTabs } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-monitoring-tabs';
import { DeputyDeanTabs } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-tabs';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/deputy-dean/constants';
import { DeputyDeanCourseIndicators } from '@/app/[locale]/(private)/module/deputy-dean/types';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/deputy-dean/utils/report-path';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2, Heading3, Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const INTL_NAMESPACE = 'private.deputy-dean';
export const dynamic = 'force-dynamic';

const metrics = ['groupCount', 'moduleCount', 'sheetCount', 'filledSheetCount'] as const;
const courses = [
  { educationLevel: 'bachelor', count: 4 },
  { educationLevel: 'master', count: 2 },
  { educationLevel: 'phd', count: 2 },
] as const;

interface Props {
  params: Promise<{ locale: string; departmentId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('views.summary') };
}

export default async function MonitoringPage({ params }: Props) {
  const route = await params;
  const departmentId = Number(route.departmentId);
  const t = await getTranslations(INTL_NAMESPACE);
  const [report, options] = await Promise.all([
    getDeputyDeanDepartmentSummary(departmentId),
    getDeputyDeanDepartments(),
  ]);
  const department = report.departments.find((item) => item.department.id === departmentId);

  const renderIndicators = (indicators: DeputyDeanCourseIndicators[], title: string) => (
    <section className="flex min-w-0 flex-col gap-3">
      <Heading3 className="text-base leading-6 lg:text-base lg:leading-6">{title}</Heading3>

      <Table className="min-w-[880px] table-fixed [&_td]:h-14 [&_td]:py-2 [&_th]:h-10">
        <TableHeader>
          <TableRow>
            <TableHead rowSpan={2} className="w-[32%]">
              {t('summary.indicator')}
            </TableHead>
            {courses.map((level) => (
              <TableHead key={level.educationLevel} colSpan={level.count} className="[&>span]:justify-center">
                {t(`summary.${level.educationLevel}`)}
              </TableHead>
            ))}
          </TableRow>
          <TableRow>
            {courses.flatMap((level) =>
              Array.from({ length: level.count }, (_, index) => (
                <TableHead key={`${level.educationLevel}-${index}`} className="[&>span]:justify-center">
                  {index + 1}
                </TableHead>
              )),
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {metrics.map((metric) => (
            <TableRow key={metric}>
              <TableCell>{t(`summary.${metric}`)}</TableCell>
              {courses.flatMap((level) =>
                Array.from({ length: level.count }, (_, index) => (
                  <TableCell key={`${level.educationLevel}-${index}`} className="text-center tabular-nums">
                    <DeputyDeanCount
                      value={
                        indicators.find(
                          (item) => item.educationLevel === level.educationLevel && item.course === index + 1,
                        )?.[metric] ?? 0
                      }
                    />
                  </TableCell>
                )),
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );

  return (
    <SubLayout
      pageTitle={t('views.summary')}
      breadcrumbs={[[getDeputyDeanReportPath({ view: DeputyDeanView.Groups }), t('title')]]}
    >
      <div className="col-span-full flex w-full min-w-0 flex-col gap-4 pb-8">
        <Heading2>{t('title')}</Heading2>
        <DeputyDeanTabs section="monitoring">
          <DeputyDeanMonitoringTabs view={DeputyDeanView.Summary} />
          <DeputyDeanDepartmentFilter departments={options} departmentId={departmentId} view={DeputyDeanView.Summary} />
          {department ? (
            <>
              {renderIndicators(department.curriculum, t('summary.curriculum'))}
              {renderIndicators(department.outwardTeaching, t('summary.outwardTeaching'))}
            </>
          ) : (
            <Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>
          )}
        </DeputyDeanTabs>
      </div>
    </SubLayout>
  );
}
