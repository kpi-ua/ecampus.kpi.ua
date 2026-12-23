'use client';

import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { getThesisSubmission } from '@/actions/thesis.actions';
import { useThesisAction } from '@/components/thesis/hooks';
import { OrderReference } from '@/components/thesis/order-reference';
import { TopicBadge } from '@/components/thesis/topic-badge';
import { TopicDialog } from '@/components/thesis/topic-dialog';
import { Description, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { usePagination } from '@/hooks/use-pagination';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import { ThesisWorkSummary } from '@/types/models/thesis';

import { useStudentSelection } from '../hooks';
import { downloadThesisFile } from '../utils/download-thesis-file';
import { isTopicReady } from '../utils/is-topic-ready';
import { OrderDialog } from './order-dialog';
import { StudentCell, SupervisorCell, TopicCell } from './work-cells';

interface Props {
  campaignId: number;
  works: ThesisWorkSummary[];
  /** Enters topics and orders: the coordinator of an active campaign. */
  canManage: boolean;
  /** Downloads the submission: the coordinator, also of a closed campaign. */
  canExport: boolean;
}

export const TopicsTable = ({ campaignId, works, canManage, canExport }: Props) => {
  const t = useTranslations('private.thesislecturer.topics');
  const { runAction, pending: exporting } = useThesisAction();
  const { paginatedItems, page } = usePagination(PAGE_SIZE_DEFAULT, works);
  const readyOnPage = paginatedItems.filter(isTopicReady).map((work) => work.studentId);
  const { selectedIds, isPageSelected, togglePage, toggleStudent, clearSelection } = useStudentSelection(readyOnPage);
  const [notOrdered, setNotOrdered] = useState(false);
  const [topicTarget, setTopicTarget] = useState<ThesisWorkSummary | null>(null);
  const [orderTargets, setOrderTargets] = useState<ThesisWorkSummary[]>([]);

  const readyWorks = useMemo(() => works.filter(isTopicReady), [works]);
  const selectedWorks = readyWorks.filter((work) => selectedIds.includes(work.studentId));

  if (works.length === 0) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-neutral-600">{t('empty')}</Paragraph>;
  }

  const offset = (page - 1) * PAGE_SIZE_DEFAULT;

  const handleExport = () => {
    // Without ids the submission covers every ready topic: a whole department would not fit into the URL.
    const allSelected = selectedWorks.length === readyWorks.length;
    const studentIds = allSelected ? [] : selectedWorks.map((work) => work.studentId);
    return runAction(() =>
      downloadThesisFile(
        () => getThesisSubmission(campaignId, studentIds, notOrdered),
        `podannia-${campaignId}-${formatDate(new Date())}.docx`,
      ),
    );
  };

  const handleOrderDone = () => {
    setOrderTargets([]);
    clearSelection();
  };

  return (
    <>
      <Show when={canExport || canManage}>
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <Show when={canManage}>
            <Button
              variant="secondary"
              disabled={selectedWorks.length === 0}
              onClick={() => setOrderTargets(selectedWorks)}
            >
              {t('order', { count: selectedWorks.length })}
            </Button>
          </Show>
          <Show when={canExport}>
            <Button loading={exporting} onClick={handleExport}>
              {selectedWorks.length > 0 ? t('export-selected', { count: selectedWorks.length }) : t('export-all')}
            </Button>
            <div className="flex items-center gap-2">
              <Checkbox
                id="thesis-not-ordered"
                checked={notOrdered}
                onCheckedChange={(checked) => setNotOrdered(checked === true)}
              />
              <Label htmlFor="thesis-not-ordered">{t('not-ordered')}</Label>
            </div>
          </Show>
        </div>
        <Description className="mb-4">{t('hint')}</Description>
      </Show>
      <Table>
        <TableHeader>
          <TableRow>
            <Show when={canExport || canManage}>
              <TableHead className="w-10">
                <Checkbox
                  checked={isPageSelected}
                  disabled={readyOnPage.length === 0}
                  onCheckedChange={(checked) => togglePage(checked === true)}
                  aria-label={t('select-all')}
                />
              </TableHead>
            </Show>
            <TableHead className="w-12">#</TableHead>
            <TableHead>{t('student')}</TableHead>
            <TableHead>{t('supervisor')}</TableHead>
            <TableHead>{t('topic')}</TableHead>
            <TableHead>{t('state')}</TableHead>
            <Show when={canManage}>
              <TableHead className="text-right">{t('actions')}</TableHead>
            </Show>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedItems.map((work, index) => (
            <TableRow key={work.studentId}>
              <Show when={canExport || canManage}>
                <TableCell>
                  <Checkbox
                    checked={selectedIds.includes(work.studentId)}
                    disabled={!isTopicReady(work)}
                    onCheckedChange={() => toggleStudent(work.studentId)}
                    aria-label={work.fullName}
                  />
                </TableCell>
              </Show>
              <TableCell>{offset + index + 1}</TableCell>
              <StudentCell campaignId={campaignId} work={work} />
              <SupervisorCell work={work} />
              <TopicCell work={work} withState={false} withEnglish />
              <TableCell>
                <TopicBadge state={work.topic.state} />
                <OrderReference topic={work.topic} />
              </TableCell>
              <Show when={canManage}>
                <TableCell className="text-right whitespace-nowrap">
                  <Show when={work.topic.state !== 'Ordered' && work.inStudyPlan}>
                    <Button variant="secondary" size="small" onClick={() => setTopicTarget(work)}>
                      {work.topic.state === 'None' ? t('enter') : t('edit')}
                    </Button>
                  </Show>
                  <Show when={work.topic.state === 'Ordered'}>
                    <Button variant="tertiary" size="small" onClick={() => setOrderTargets([work])}>
                      {t('new-order')}
                    </Button>
                  </Show>
                </TableCell>
              </Show>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Show when={works.length > PAGE_SIZE_DEFAULT}>
        <PaginationWithLinks page={page} pageSize={PAGE_SIZE_DEFAULT} totalCount={works.length} />
      </Show>
      {topicTarget && <TopicDialog campaignId={campaignId} work={topicTarget} onClose={() => setTopicTarget(null)} />}
      {orderTargets.length > 0 && (
        <OrderDialog
          campaignId={campaignId}
          works={orderTargets}
          onClose={() => setOrderTargets([])}
          onDone={handleOrderDone}
        />
      )}
    </>
  );
};
