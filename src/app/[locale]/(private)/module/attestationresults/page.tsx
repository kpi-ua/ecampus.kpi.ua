import { getTranslations } from 'next-intl/server';

import {
  getAttestationReportGroups,
  getAttestationReportOptions,
  getAttestationReportStudents,
} from '@/actions/attestation-results.actions';
import { ReportAttestationFilter } from '@/app/[locale]/(private)/module/attestationresults/components/report-attestation-filter';
import { ReportCoursesTable } from '@/app/[locale]/(private)/module/attestationresults/components/report-courses-table';
import { ReportDepartmentFilter } from '@/app/[locale]/(private)/module/attestationresults/components/report-department-filter';
import { ReportDepartmentTable } from '@/app/[locale]/(private)/module/attestationresults/components/report-department-table';
import { ReportFacultyFilter } from '@/app/[locale]/(private)/module/attestationresults/components/report-faculty-filter';
import { ReportGroupsTable } from '@/app/[locale]/(private)/module/attestationresults/components/report-groups-table';
import { ReportSemesterFilter } from '@/app/[locale]/(private)/module/attestationresults/components/report-semester-filter';
import { ReportStudentsTable } from '@/app/[locale]/(private)/module/attestationresults/components/report-students-table';
import { ReportYearFilter } from '@/app/[locale]/(private)/module/attestationresults/components/report-year-filter';
import { AttestationReportView } from '@/app/[locale]/(private)/module/attestationresults/constants';
import { getAttestationReportQuery } from '@/app/[locale]/(private)/module/attestationresults/utils/report-query';
import { Heading2, Paragraph } from '@/components/typography';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Show } from '@/components/utils/show';
import { LocaleProps } from '@/types/locale-props';

const INTL_NAMESPACE = 'private.attestation-results';

interface Props extends LocaleProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });

  return {
    title: t('title'),
  };
}

export default async function AttestationResultsPage({ searchParams }: Props) {
  const t = await getTranslations('private.attestation-reports');
  const options = await getAttestationReportOptions();
  const query = getAttestationReportQuery(await searchParams, options);
  const [groups, students] = await Promise.all([
    getAttestationReportGroups(query),
    getAttestationReportStudents(query),
  ]);
  const groupIds = new Set(groups.map(({ id }) => id));
  const hasStudents = students.some(({ groupId }) => groupIds.has(groupId));
  const reports = {
    [AttestationReportView.Groups]: <ReportGroupsTable groups={groups} query={query} />,
    [AttestationReportView.Courses]: <ReportCoursesTable groups={groups} query={query} />,
    [AttestationReportView.Department]: <ReportDepartmentTable groups={groups} query={query} />,
    [AttestationReportView.Students]: <ReportStudentsTable groups={groups} students={students} query={query} />,
  };
  return (
    <Tabs defaultValue={AttestationReportView.Groups} className="flex min-w-0 flex-col gap-6">
      <div className="overflow-x-auto">
        <TabsList className="bg-white" size="small">
          {Object.values(AttestationReportView).map((view) => (
            <TabsTrigger key={view} value={view}>
              {t(`views.${view}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {Object.values(AttestationReportView).map((view) => (
        <TabsContent key={view} value={view} className="mt-0">
          <Card className="flex min-w-0 flex-col gap-6 rounded-3xl p-4 sm:p-6">
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
                <Heading2 className="text-xl leading-tight text-neutral-900 lg:text-2xl lg:leading-tight">
                  {t(view === AttestationReportView.Courses ? 'views.department' : `views.${view}`)}
                </Heading2>
                <div className="flex min-w-0 flex-wrap items-center gap-x-6 gap-y-3">
                  <ReportYearFilter years={options.years} yearId={query.yearId} />
                  <ReportSemesterFilter />
                  <ReportAttestationFilter attestations={options.attestations} attestationId={query.attestationId} />
                </div>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <ReportFacultyFilter departments={options.departments} departmentId={query.departmentId} />
                <ReportDepartmentFilter departments={options.departments} departmentId={query.departmentId} />
              </div>
            </div>
            <Show
              when={view === AttestationReportView.Students ? hasStudents : groups.length > 0}
              fallback={
                <Paragraph className="my-0 py-8 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>
              }
            >
              {reports[view]}
            </Show>
          </Card>
        </TabsContent>
      ))}
    </Tabs>
  );
}
