'use client';

import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { unassignThesisSupervisor } from '@/actions/thesis.actions';
import { Description, Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { usePagination } from '@/hooks/use-pagination';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import { ThesisSupervisor, ThesisTopicState, ThesisWorkSummary } from '@/types/models/thesis';

import { TOPIC_BADGE } from '../constants';
import { AdmissionBadge } from './admission-badge';
import { AssignDialog } from './assign-dialog';
import { CommentDialog } from './comment-dialog';
import { DefenceSummary } from './defence-summary';
import { StudentLink } from './student-link';

const ALL = 'all';
const TOPIC_STATES: ThesisTopicState[] = ['None', 'Proposed', 'Returned', 'Agreed', 'Ordered'];
const STATUSES = ['None', 'Pending', 'Assigned', 'NotInPlan'] as const;
const ADMISSION = ['admitted', 'not-admitted'] as const;

interface Filters {
  group: string;
  supervisor: string;
  status: string;
  topic: string;
  admission: string;
}

const NO_FILTERS: Filters = { group: ALL, supervisor: ALL, status: ALL, topic: ALL, admission: ALL };

const matches = (work: ThesisWorkSummary, filters: Filters) =>
  (filters.group === ALL || work.groupName === filters.group) &&
  (filters.supervisor === ALL ||
    (work.assignmentState === 'Assigned' && String(work.supervisorId) === filters.supervisor)) &&
  (filters.status === ALL ||
    (filters.status === 'NotInPlan' ? work.inStudyPlan === false : work.assignmentState === filters.status)) &&
  (filters.topic === ALL || work.topic.state === filters.topic) &&
  (filters.admission === ALL || (work.admission?.admitted ?? false) === (filters.admission === 'admitted'));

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
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const filtered = useMemo(() => works.filter((work) => matches(work, filters)), [works, filters]);
  const { paginatedItems, page } = usePagination(PAGE_SIZE_DEFAULT, filtered);
  const [assignTarget, setAssignTarget] = useState<ThesisWorkSummary | null>(null);
  const [unassignTarget, setUnassignTarget] = useState<ThesisWorkSummary | null>(null);

  const groups = useMemo(() => [...new Set(works.map((work) => work.groupName))].sort(), [works]);
  const withAdmission = works.some((work) => work.admission);

  if (works.length === 0) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-neutral-600">{t('empty')}</Paragraph>;
  }

  const offset = (page - 1) * PAGE_SIZE_DEFAULT;
  const set = (key: keyof Filters) => (value: string) => setFilters((current) => ({ ...current, [key]: value }));
  const filtering = Object.values(filters).some((value) => value !== ALL);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Select value={filters.group} onValueChange={set('group')}>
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
        <Select value={filters.supervisor} onValueChange={set('supervisor')}>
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
        <Select value={filters.status} onValueChange={set('status')}>
          <SelectTrigger variant="small" className="w-52" aria-label={t('filter.status')}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t('filter.all-statuses')}</SelectItem>
            {STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {status === 'NotInPlan' ? t('not-in-plan') : t(`assignment.${status}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filters.topic} onValueChange={set('topic')}>
          <SelectTrigger variant="small" className="w-52" aria-label={t('filter.topic')}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t('filter.all-topics')}</SelectItem>
            {TOPIC_STATES.map((state) => (
              <SelectItem key={state} value={state}>
                {tTopic(state)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Show when={withAdmission}>
          <Select value={filters.admission} onValueChange={set('admission')}>
            <SelectTrigger variant="small" className="w-48" aria-label={t('filter.admission')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>{t('filter.all-admission')}</SelectItem>
              {ADMISSION.map((value) => (
                <SelectItem key={value} value={value}>
                  {t(`filter.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Show>
        <Show when={filtering}>
          <Button variant="tertiary" size="small" onClick={() => setFilters(NO_FILTERS)}>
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
                <TableCell>
                  <StudentLink campaignId={campaignId} work={work} />
                  <Description className="my-0 text-xs">{work.groupName}</Description>
                  <Show when={work.inStudyPlan === false}>
                    <Badge variant="orange" className="mt-1">
                      {t('not-in-plan')}
                    </Badge>
                  </Show>
                </TableCell>
                <TableCell>
                  {work.assignmentState === 'None' ? '—' : work.supervisorName}
                  <Badge
                    variant={work.assignmentState === 'Assigned' ? 'success' : 'neutral'}
                    className="mt-1 block w-fit"
                  >
                    {t(`assignment.${work.assignmentState}`)}
                  </Badge>
                </TableCell>
                <TableCell className="max-w-md whitespace-normal">
                  {work.topic.uk ?? '—'}
                  <Badge variant={TOPIC_BADGE[work.topic.state]} className="mt-1 block w-fit">
                    {tTopic(work.topic.state)}
                  </Badge>
                </TableCell>
                <TableCell>{t('items-done', { done: work.itemsDone, total: itemCount })}</TableCell>
                <TableCell>
                  <AdmissionBadge admission={work.admission} />
                  <DefenceSummary defence={work.defence} className="my-1 text-xs text-neutral-600" />
                </TableCell>
                <Show when={canManage}>
                  <TableCell className="text-right whitespace-nowrap">
                    <Show when={work.inStudyPlan !== false}>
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
      <AssignDialog
        campaignId={campaignId}
        work={assignTarget}
        supervisors={supervisors}
        onClose={() => setAssignTarget(null)}
      />
      <CommentDialog
        open={!!unassignTarget}
        title={tUnassign('title')}
        description={
          unassignTarget
            ? tUnassign('description', {
                student: unassignTarget.fullName,
                supervisor: unassignTarget.supervisorName ?? '',
              })
            : ''
        }
        submit={tUnassign('submit')}
        done={tUnassign('done')}
        onSubmit={(comment) => unassignThesisSupervisor(campaignId, unassignTarget!.studentId, comment)}
        onClose={() => setUnassignTarget(null)}
      />
    </>
  );
};
