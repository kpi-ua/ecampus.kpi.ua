import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import {
  getThesisBoards,
  getThesisCampaigns,
  getThesisCampaignWorks,
  getThesisDepartments,
  getThesisMarks,
  getThesisStaff,
  getThesisSupervisors,
} from '@/actions/thesis.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Description, Heading2, Heading4 } from '@/components/typography';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabSheetTrigger } from '@/components/ui/tabs';
import { Show } from '@/components/utils/show';
import { formatDate } from '@/lib/utils';

import { AdmissionTable } from '../components/admission-table';
import { AttentionList } from '../components/attention-list';
import { BoardsPanel } from '../components/boards-panel';
import { CampaignActions } from '../components/campaign-actions';
import { CampaignCounters } from '../components/campaign-counters';
import { CampaignDates } from '../components/campaign-dates';
import { CampaignImport } from '../components/campaign-import';
import { CampaignItems } from '../components/campaign-items';
import { StudentsTable } from '../components/students-table';
import { SupervisorsPanel } from '../components/supervisors-panel';
import { TopicsTable } from '../components/topics-table';
import { WorksTable } from '../components/works-table';
import { THESIS_LECTURER_PATH } from '../constants';
import { academicYearLabel } from '../utils/academic-year';

const INTL_NAMESPACE = 'private.thesislecturer';

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('works.title') };
}

export default async function ThesisCampaignPage({ params }: PageProps) {
  const t = await getTranslations(INTL_NAMESPACE);
  const id = Number((await params).id);
  if (!Number.isInteger(id)) {
    notFound();
  }

  const [campaigns, departments, result, supervisors, marks, boards] = await Promise.all([
    getThesisCampaigns(),
    getThesisDepartments(),
    getThesisCampaignWorks(id),
    getThesisSupervisors(id),
    getThesisMarks(id),
    getThesisBoards(id),
  ]);
  const campaign = campaigns.find((item) => item.id === id);
  if (!campaign || !result || !supervisors) {
    notFound();
  }

  const isCoordinator = departments.some(
    (department) => department.id === campaign.departmentId && department.canManage,
  );
  const canManage = campaign.state === 'Active' && isCoordinator;
  const staff = canManage ? await getThesisStaff(id) : null;
  const withoutSupervisor = result.works.filter((work) => work.assignmentState !== 'Assigned').length;
  const withoutTopic = result.works.filter((work) => work.topic.state === 'None').length;

  return (
    <SubLayout pageTitle={t('works.title')} breadcrumbs={[[THESIS_LECTURER_PATH, t('title')]]}>
      <div className="col-span-12 flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <Heading2>{t('works.title')}</Heading2>
            <Description>
              {t('works.subtitle', {
                department: campaign.departmentName,
                year: academicYearLabel(campaign.studyYear),
                level: t(`level.${campaign.level}`),
              })}
            </Description>
          </div>
          <Show when={isCoordinator}>
            <CampaignActions campaign={campaign} canClose={canManage} />
          </Show>
        </div>
        <Show when={!result.studyPlanAvailable}>
          <Alert variant="destructive">
            <AlertDescription>{t('works.unavailable')}</AlertDescription>
          </Alert>
        </Show>
        <Show when={campaign.state === 'Archived'}>
          <Alert>
            <AlertDescription>
              {campaign.closedAt ? t('campaign.closed-at', { date: formatDate(campaign.closedAt) }) : t('errors.E4')}
            </AlertDescription>
          </Alert>
        </Show>
        <CampaignCounters works={result.works} unmatched={result.unmatched} />
        {marks && <AttentionList campaignId={id} works={result.works} items={campaign.items} marks={marks} />}
        <Tabs defaultValue="works">
          <TabsList className="h-auto justify-start rounded-none border-0 bg-transparent p-0" size="small">
            <TabSheetTrigger value="works">{t('works.tab', { count: result.works.length })}</TabSheetTrigger>
            <TabSheetTrigger value="distribution">
              {t('distribution.tab', { count: withoutSupervisor })}
            </TabSheetTrigger>
            <TabSheetTrigger value="topics">{t('topics.tab', { count: withoutTopic })}</TabSheetTrigger>
            <Show when={!!marks}>
              <TabSheetTrigger value="admission">{t('admission.tab')}</TabSheetTrigger>
            </Show>
            <Show when={!!boards}>
              <TabSheetTrigger value="boards">{t('boards.tab')}</TabSheetTrigger>
            </Show>
            <TabSheetTrigger value="campaign">{t('items.tab')}</TabSheetTrigger>
          </TabsList>
          <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
            <TabsContent value="works" className="mt-0">
              <WorksTable
                campaignId={id}
                works={result.works}
                supervisors={supervisors}
                itemCount={campaign.items.length}
                canManage={canManage}
              />
            </TabsContent>
            <TabsContent value="distribution" className="mt-0">
              <SupervisorsPanel
                campaignId={id}
                defaultQuota={campaign.defaultQuota}
                supervisors={supervisors}
                staff={staff}
              />
            </TabsContent>
            <TabsContent value="topics" className="mt-0">
              <TopicsTable campaignId={id} works={result.works} canManage={canManage} canExport={isCoordinator} />
            </TabsContent>
            {marks && (
              <TabsContent value="admission" className="mt-0">
                <AdmissionTable
                  campaignId={id}
                  items={campaign.items}
                  works={result.works}
                  marks={marks}
                  canManage={canManage}
                />
              </TabsContent>
            )}
            {boards && (
              <TabsContent value="boards" className="mt-0">
                <BoardsPanel
                  campaignId={id}
                  studyYear={campaign.studyYear}
                  boards={boards}
                  works={result.works}
                  items={campaign.items}
                  canManage={canManage}
                />
              </TabsContent>
            )}
            <TabsContent value="campaign" className="mt-0">
              <Show when={canManage}>
                <CampaignImport campaignId={id} />
              </Show>
              <CampaignDates campaign={campaign} canManage={canManage} />
              <CampaignItems campaignId={id} items={campaign.items} canManage={canManage} />
            </TabsContent>
          </Card>
        </Tabs>
        <Show when={result.unmatched.length > 0}>
          <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
            <Heading4 className="mt-0 mb-2">{t('works.unmatched-title', { count: result.unmatched.length })}</Heading4>
            <Description className="mb-4">{t('works.unmatched-description')}</Description>
            <StudentsTable students={result.unmatched} empty="" />
          </div>
        </Show>
      </div>
    </SubLayout>
  );
}
