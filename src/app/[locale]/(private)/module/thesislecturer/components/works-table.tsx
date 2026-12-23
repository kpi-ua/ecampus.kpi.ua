'use client';

import { useTranslations } from 'next-intl';
import { inferParserType, useQueryStates } from 'nuqs';
import { alphabetical, unique } from 'radash';
import { useMemo, useState } from 'react';

import { unassignThesisSupervisor } from '@/actions/thesis.actions';
import { AssignDialog } from '@/components/thesis/assign-dialog';
import { CommentDialog } from '@/components/thesis/comment-dialog';
import { Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { usePagination } from '@/hooks/use-pagination';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import { THESIS_TOPIC_STATES, ThesisSupervisor, ThesisWorkSummary } from '@/types/models/thesis';

import { WORK_ADMISSION, WORK_STATUSES, worksFilterParams, worksSearchParams } from '../search-params';
import { DefenceCell, ProgressCell, StudentCell, SupervisorCell, TopicCell } from './work-cells';

const ALL = 'all';

type Filters = inferParserType<typeof worksFilterParams>;

const matches = (work: ThesisWorkSummary, filters: Filters) =>
  (!filters.group || work.groupName === filters.group) &&
  (!filters.supervisor || (work.assignmentState === 'Assigned' && String(work.supervisorId) === filters.supervisor)) &&
  (!filters.status || (filters.status === 'NotInPlan' ? !work.inStudyPlan : work.assignmentState === filters.status)) &&
  (!filters.topic || work.topic.state === filters.topic) &&
  (!filters.admission || (work.admission?.admitted ?? false) === (filters.admission === 'admitted'));

interface Props {
  campaignId: number;
  works: ThesisWorkSummary[];
  supervisors: ThesisSupervisor[];
  /** The number of the campaign's items, for «виконано N з M». */
  itemCount: number;
  canManage: boolean;
}

/** «Список робіт» of the department (FR-10): filters by group, supervisor and statuses. */
export const WorksTable = ({ campaignId, works, supervisors, itemCount, canManage }: Props) => {
  const t = useTranslations('private.thesislecturer.works');
  const tTopic = useTranslations('private.thesislecturer.topics.state-name');
  const tUnassign = useTranslations('private.thesislecturer.unassign');
  const [{ page: _, ...filters }, setSearchParams] = useQueryStates(worksSearchParams);
  const filtered = useMemo(() => works.filter((work) => matches(work, filters)), [works, filters]);
  const { paginatedItems, page } = usePagination(PAGE_SIZE_DEFAULT, filtered);
  const [assignTarget, setAssignTarget] = useState<ThesisWorkSummary | null>(null);
  const [unassignTarget, setUnassignTarget] = useState<ThesisWorkSummary | null>(null);

  const groups = useMemo(() => alphabetical(unique(works.map((work) => work.groupName)), (group) => group), [works]);
  const withAdmission = works.some((work) => work.admission);

  if (works.length === 0) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-neutral-600">{t('empty')}</Paragraph>;
  }

  const offset = (page - 1) * PAGE_SIZE_DEFAULT;
  // The select's «all» is no filter, so it leaves the URL; another list of works opens on its first page.
  const handleFilterChange = (key: keyof Filters) => (value: string) =>
    setSearchParams({ [key]: value === ALL ? null : value, page: null });
  const filtering = Object.values(filters).some((value) => value !== null);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Select value={filters.group ?? ALL} onValueChange={handleFilterChange('group')}>
          <SelectTrigger variant="small" className="w-40" aria-label={t('filter.group')}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t('filter.all-groups')}</SelectItem>
            {groups.map((group) => (
              <SelectItem key={group} value={group}>
                {group}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filters.supervisor ?? ALL} onValueChange={handleFilterChange('supervisor')}>
          <SelectTrigger variant="small" className="w-56" aria-label={t('filter.supervisor')}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t('filter.all-supervisors')}</SelectItem>
            {supervisors.map((supervisor) => (
              <SelectItem key={supervisor.userAccountId} value={String(supervisor.userAccountId)}>
                {supervisor.fullName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filters.status ?? ALL} onValueChange={handleFilterChange('status')}>
          <SelectTrigger variant="small" className="w-52" aria-label={t('filter.status')}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t('filter.all-statuses')}</SelectItem>
            {WORK_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {status === 'NotInPlan' ? t('not-in-plan') : t(`assignment.${status}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filters.topic ?? ALL} onValueChange={handleFilterChange('topic')}>
          <SelectTrigger variant="small" className="w-52" aria-label={t('filter.topic')}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t('filter.all-topics')}</SelectItem>
            {THESIS_TOPIC_STATES.map((state) => (
              <SelectItem key={state} value={state}>
                {tTopic(state)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Show when={withAdmission}>
          <Select value={filters.admission ?? ALL} onValueChange={handleFilterChange('admission')}>
            <SelectTrigger variant="small" className="w-48" aria-label={t('filter.admission')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>{t('filter.all-admission')}</SelectItem>
              {WORK_ADMISSION.map((value) => (
                <SelectItem key={value} value={value}>
                  {t(`filter.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Show>
        <Show when={filtering}>
          <Button variant="tertiary" size="small" onClick={() => setSearchParams(null)}>
            {t('filter.reset')}
          </Button>
        </Show>
      </div>
      {filtered.length === 0 ? (
        <Paragraph className="my-0 py-12 text-center text-sm text-neutral-600">{t('filter.empty')}</Paragraph>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead>{t('student')}</TableHead>
              <TableHead>{t('supervisor')}</TableHead>
              <TableHead>{t('topic')}</TableHead>
              <TableHead>{t('items')}</TableHead>
              <TableHead>{t('defence')}</TableHead>
              <Show when={canManage}>
                <TableHead className="text-right">{t('actions')}</TableHead>
              </Show>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedItems.map((work, index) => (
              <TableRow key={work.studentId}>
                <TableCell>{offset + index + 1}</TableCell>
                <StudentCell campaignId={campaignId} work={work} withPlanState />
                <SupervisorCell work={work} withState />
                <TopicCell work={work} />
                <ProgressCell work={work} itemCount={itemCount} />
                <DefenceCell work={work} />
                <Show when={canManage}>
                  <TableCell className="text-right whitespace-nowrap">
                    <Show when={work.inStudyPlan}>
                      <Button variant="secondary" size="small" onClick={() => setAssignTarget(work)}>
                        {work.assignmentState === 'Assigned' ? t('change') : t('assign')}
                      </Button>
                    </Show>
                    <Show when={work.assignmentState === 'Assigned'}>
                      <Button variant="tertiary" size="small" className="ml-2" onClick={() => setUnassignTarget(work)}>
                        {t('unassign')}
                      </Button>
                    </Show>
                  </TableCell>
                </Show>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <Show when={filtered.length > PAGE_SIZE_DEFAULT}>
        <PaginationWithLinks page={page} pageSize={PAGE_SIZE_DEFAULT} totalCount={filtered.length} />
      </Show>
      {assignTarget && (
        <AssignDialog
          campaignId={campaignId}
          work={assignTarget}
          supervisors={supervisors}
          onClose={() => setAssignTarget(null)}
        />
      )}
      {unassignTarget && (
        <CommentDialog
          title={tUnassign('title')}
          description={tUnassign('description', {
            student: unassignTarget.fullName,
            supervisor: unassignTarget.supervisorName ?? '',
          })}
          submit={tUnassign('submit')}
          done={tUnassign('done')}
          onSubmit={(comment) => unassignThesisSupervisor(campaignId, unassignTarget.studentId, comment)}
          onClose={() => setUnassignTarget(null)}
        />
      )}
    </>
  );
};
