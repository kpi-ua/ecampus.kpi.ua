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
import { Description, Heading2 } from '@/components/typography';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { TabsContent, TabsList, TabSheetTrigger } from '@/components/ui/tabs';
import { Show } from '@/components/utils/show';
import { formatDate } from '@/lib/utils';

import { AdmissionTable } from '../components/admission-table';
import { AttentionList } from '../components/attention-list';
import { BoardsPanel } from '../components/boards-panel';
import { CampaignActions } from '../components/campaign-actions';
import { CampaignCounters } from '../components/campaign-counters';
import { CampaignDates } from '../components/campaign-dates';
import { CampaignItems } from '../components/campaign-items';
import { Panel } from '../components/panel';
import { SupervisorsPanel } from '../components/supervisors-panel';
import { TopicsTable } from '../components/topics-table';
import { UrlTabs } from '../components/url-tabs';
import { WorksTable } from '../components/works-table';
import { THESIS_LECTURER_PATH } from '../constants';
import { campaignParams } from '../utils/campaign-params';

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
  const { id } = await params;

  const [campaigns, departments, works, supervisors, marks, boards] = await Promise.all([
    getThesisCampaigns(),
    getThesisDepartments(),
    getThesisCampaignWorks(id),
    getThesisSupervisors(id),
    getThesisMarks(id),
    getThesisBoards(id),
  ]);
  const campaign = campaigns.find((item) => String(item.id) === id);
  if (!campaign || !works || !supervisors) {
    notFound();
  }

  const isCoordinator = departments.some(
    (department) => department.id === campaign.departmentId && department.canManage,
  );
  const canManage = campaign.state === 'Active' && isCoordinator;
  const staff = canManage ? await getThesisStaff(id) : null;
  const withoutSupervisor = works.filter((work) => work.assignmentState !== 'Assigned').length;
  const withoutTopic = works.filter((work) => work.topic.state === 'None').length;
  const tabs = [
    'works',
    'distribution',
    'topics',
    ...(marks ? ['admission'] : []),
    ...(boards ? ['boards'] : []),
    'campaign',
  ];

  return (
    <SubLayout pageTitle={t('works.title')} breadcrumbs={[[THESIS_LECTURER_PATH, t('title')]]}>
      <div className="col-span-12 flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <Heading2>{t('works.title')}</Heading2>
            <Description>
              {t(
                'works.subtitle',
                campaignParams(campaign, (level) => t(`level.${level}`)),
              )}
            </Description>
          </div>
          <Show when={isCoordinator}>
            <CampaignActions campaign={campaign} canClose={canManage} />
          </Show>
        </div>
        <Show when={campaign.state === 'Archived'}>
          <Alert>
            <AlertDescription>
              {campaign.closedAt ? t('campaign.closed-at', { date: formatDate(campaign.closedAt) }) : t('errors.E4')}
            </AlertDescription>
          </Alert>
        </Show>
        <CampaignCounters works={works} />
        {marks && <AttentionList campaignId={campaign.id} works={works} items={campaign.items} marks={marks} />}
        <UrlTabs tabs={tabs}>
          <TabsList className="h-auto justify-start rounded-none border-0 bg-transparent p-0" size="small">
            <TabSheetTrigger value="works">{t('works.tab', { count: works.length })}</TabSheetTrigger>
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
          <Panel>
            <TabsContent value="works" className="mt-0">
              <WorksTable
                campaignId={campaign.id}
                works={works}
                supervisors={supervisors}
                itemCount={campaign.items.length}
                canManage={canManage}
              />
            </TabsContent>
            <TabsContent value="distribution" className="mt-0">
              <SupervisorsPanel
                key={campaign.defaultQuota ?? 'none'}
                campaignId={campaign.id}
                defaultQuota={campaign.defaultQuota}
                supervisors={supervisors}
                staff={staff}
              />
            </TabsContent>
            <TabsContent value="topics" className="mt-0">
              <TopicsTable campaignId={campaign.id} works={works} canManage={canManage} canExport={isCoordinator} />
            </TabsContent>
            {marks && (
              <TabsContent value="admission" className="mt-0">
                <AdmissionTable
                  campaignId={campaign.id}
                  items={campaign.items}
                  works={works}
                  marks={marks}
                  canManage={canManage}
                />
              </TabsContent>
            )}
            {boards && (
              <TabsContent value="boards" className="mt-0">
                <BoardsPanel
                  campaignId={campaign.id}
                  studyYear={campaign.studyYear}
                  boards={boards}
                  works={works}
                  items={campaign.items}
                  canManage={canManage}
                />
              </TabsContent>
            )}
            <TabsContent value="campaign" className="mt-0">
              {/* Keyed on the stored dates, so that the form follows «Закрити вибір зараз» instead of saving the old end. */}
              <CampaignDates
                key={[campaign.choiceDateStart, campaign.choiceDateEnd, campaign.topicDateEnd].join('|')}
                campaign={campaign}
                canManage={canManage}
              />
              <CampaignItems campaignId={campaign.id} items={campaign.items} canManage={canManage} />
            </TabsContent>
          </Panel>
        </UrlTabs>
      </div>
    </SubLayout>
  );
}
