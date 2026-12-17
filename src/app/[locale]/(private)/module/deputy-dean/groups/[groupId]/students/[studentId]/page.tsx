import { getTranslations } from 'next-intl/server';
import { type SearchParams } from 'nuqs/server';

import {
  getDeputyDeanGroups,
  getDeputyDeanStudentRecord,
  getDeputyDeanAgreements,
  getDeputyDeanStudentResults,
} from '@/actions/deputy-dean.actions';
import { StudentAttestationTable } from '@/app/[locale]/(private)/module/dean/(directory)/students/[studentId]/components/student-attestation-table';
import { StudentSummary } from '@/app/[locale]/(private)/module/dean/(directory)/students/[studentId]/components/student-summary';
import { StudentSurveyTable } from '@/app/[locale]/(private)/module/dean/(directory)/students/[studentId]/components/student-survey-table';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-report-header';
import { DeputyDeanTabs } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-tabs';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/deputy-dean/constants';
import { loadStudentResultsSearchParams } from '@/app/[locale]/(private)/module/deputy-dean/student-results-search-params';
import { Paragraph } from '@/components/typography';
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Tabs, TabsList, TabsContent, TabsTrigger } from '@/components/ui/tabs';
import { Show } from '@/components/utils/show';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';

import { DeputyDeanResultsTable } from './components/deputy-dean-results-table';
import { StudentMonitoring } from './components/student-monitoring';

const INTL_NAMESPACE = 'private.deputy-dean';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ locale: string; groupId: string; studentId: string }>;
  searchParams: Promise<SearchParams>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('views.results') };
}

export default async function StudentResultsPage({ params, searchParams }: Props) {
  const query = await loadStudentResultsSearchParams(searchParams);
  const { groupId: groupIdParam, studentId: studentIdParam } = await params;
  const groupId = Number(groupIdParam);
  const studentId = Number(studentIdParam);
  const [{ data: results, error: resultsError }, t, groups, agreements, { data: record, error: recordError }] =
    await Promise.all([
      getDeputyDeanStudentResults({
        studentId,
        groupId,
        page: query.page,
        pageSize: PAGE_SIZE_DEFAULT,
        sort: query.sort,
        descending: query.direction === 'desc',
      }),
      getTranslations(INTL_NAMESPACE),
      getDeputyDeanGroups(),
      getDeputyDeanAgreements(groupId),
      getDeputyDeanStudentRecord(studentId),
    ]);

  const student = agreements?.find((item) => item.studentId === studentId);
  const group = groups?.find((item) => item.group.id === groupId);
  const title = record?.fullName ?? student?.fullName ?? t('views.results');
  return (
    <DeputyDeanTabs pageTitle={title} section="groups">
      <DeputyDeanReportHeader parent={{ view: DeputyDeanView.Groups }} title={title} />
      <StudentSummary
        student={{
          ...record,
          course: record?.course ?? group?.course,
          department: record?.department ?? student?.department ?? group?.department,
          groupName: record?.groupName ?? student?.group.name ?? group?.group.name,
        }}
      />
      <Tabs defaultValue="surveys" className="min-w-0">
        <div className="overflow-x-auto">
          <TabsList size="small">
            {['surveys', 'calendar', 'monitoring', 'session'].map((tab) => (
              <TabsTrigger key={tab} value={tab}>
                {t(`studentTabs.${tab}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {record ? (
          <>
            <TabsContent value="surveys" className="mt-6">
              <StudentSurveyTable surveys={record.surveys} />
            </TabsContent>
            <TabsContent value="calendar" className="mt-6">
              <StudentAttestationTable attestations={record.attestations} />
            </TabsContent>
            <TabsContent value="monitoring" className="mt-6">
              <StudentMonitoring studentId={studentId} sheets={record.monitoringSheets} />
            </TabsContent>
          </>
        ) : (
          ['surveys', 'calendar', 'monitoring'].map((tab) => (
            <TabsContent key={tab} value={tab}>
              <Paragraph className="my-0 py-12 text-center text-muted-foreground">{t(recordError)}</Paragraph>
            </TabsContent>
          ))
        )}
        <TabsContent value="session" className="mt-6 space-y-6">
          {results ? (
            <>
              <DeputyDeanResultsTable results={results.items} />
              <Show when={results.totalCount > results.pageSize}>
                <PaginationWithLinks page={query.page} pageSize={results.pageSize} totalCount={results.totalCount} />
              </Show>
            </>
          ) : (
            <Paragraph className="my-0 py-12 text-center text-muted-foreground">{t(resultsError)}</Paragraph>
          )}
        </TabsContent>
      </Tabs>
    </DeputyDeanTabs>
  );
}
