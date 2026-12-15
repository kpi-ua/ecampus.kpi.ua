import { getTranslations } from 'next-intl/server';
import { type SearchParams } from 'nuqs/server';
import { dash } from 'radash';

import {
  getDeputyDeanGroups,
  getDeputyDeanStudentRecord,
  getDeputyDeanAgreements,
  getDeputyDeanStudentResults,
} from '@/actions/deputy-dean.actions';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-report-header';
import { DeputyDeanTabs } from '@/app/[locale]/(private)/module/deputy-dean/components/deputy-dean-tabs';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/deputy-dean/constants';
import { loadStudentResultsSearchParams } from '@/app/[locale]/(private)/module/deputy-dean/student-results-search-params';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/deputy-dean/utils/report-path';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2, Paragraph } from '@/components/typography';
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Tabs, TabsList, TabsContent, TabsTrigger } from '@/components/ui/tabs';
import { Show } from '@/components/utils/show';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';

import { DeputyDeanResultsTable } from './components/deputy-dean-results-table';
import { StudentRecords } from './components/student-records';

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
  const [
    { data: results, error: resultsError },
    t,
    groups,
    agreements,
    { data: record, error: recordError },
    profile,
    form,
  ] = await Promise.all([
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
    getTranslations('private.profile.info'),
    getTranslations('global.enums.study-form'),
  ]);

  const student = agreements?.find((item) => item.studentId === studentId);
  const group = groups?.find((item) => item.group.id === groupId);
  const studyForm = dash(record?.studyForm ?? '');
  const details = [
    [profile('education-form'), studyForm && form.has(studyForm) ? form(studyForm) : null],
    [profile('speciality'), [record?.speciality, record?.specialityCode].filter(Boolean).join(' ')],
    [t('columns.course'), record?.course ?? group?.course],
    [t('columns.department'), record?.department ?? student?.department ?? group?.department],
    [t('columns.group'), record?.groupName ?? student?.group.name ?? group?.group.name],
  ];
  return (
    <SubLayout
      pageTitle={record?.fullName ?? student?.fullName ?? t('views.results')}
      breadcrumbs={[[getDeputyDeanReportPath({ view: DeputyDeanView.Groups }), t('title')]]}
    >
      <div className="col-span-full flex w-full min-w-0 flex-col gap-4 pb-8">
        <Heading2>{t('title')}</Heading2>
        <DeputyDeanTabs section="groups">
          <DeputyDeanReportHeader
            parent={{ view: DeputyDeanView.Groups }}
            title={record?.fullName ?? student?.fullName ?? t('views.results')}
          />
          <dl className="flex flex-wrap gap-y-4 divide-x">
            {details.map(
              ([label, value]) =>
                value != null &&
                value !== '' && (
                  <div key={label} className="flex flex-col-reverse px-6 first:pl-2">
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ),
            )}
          </dl>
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
              <StudentRecords record={record} studentId={studentId} />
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
                    <PaginationWithLinks
                      page={query.page}
                      pageSize={results.pageSize}
                      totalCount={results.totalCount}
                    />
                  </Show>
                </>
              ) : (
                <Paragraph className="my-0 py-12 text-center text-muted-foreground">{t(resultsError)}</Paragraph>
              )}
            </TabsContent>
          </Tabs>
        </DeputyDeanTabs>
      </div>
    </SubLayout>
  );
}
