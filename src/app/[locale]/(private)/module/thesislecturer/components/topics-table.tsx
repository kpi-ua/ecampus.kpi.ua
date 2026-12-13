'use client';

import { useTranslations } from 'next-intl';
import { toggle } from 'radash';
import { useMemo, useState } from 'react';

import { getThesisSubmission } from '@/actions/thesis.actions';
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

import { isTopicReady } from '../constants';
import { useThesisAction } from '../hooks';
import { PAGE_PARAMS } from '../search-params';
import { saveThesisFile } from '../utils/save-thesis-file';
import { OrderDialog } from './order-dialog';
import { TopicDialog } from './topic-dialog';
import { StudentCell, SupervisorCell, TopicBadge, TopicCell } from './work-cells';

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
  const { run, pending: exporting } = useThesisAction();
  const { paginatedItems, page } = usePagination(PAGE_SIZE_DEFAULT, works, PAGE_PARAMS.topics);
  const [selected, setSelected] = useState<number[]>([]);
  const [notOrdered, setNotOrdered] = useState(false);
  const [topicTarget, setTopicTarget] = useState<ThesisWorkSummary | null>(null);
  const [orderTargets, setOrderTargets] = useState<ThesisWorkSummary[]>([]);

  const ready = useMemo(() => works.filter(isTopicReady), [works]);
  const selectedWorks = ready.filter((work) => selected.includes(work.studentId));

  if (works.length === 0) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-neutral-600">{t('empty')}</Paragraph>;
  }

  const offset = (page - 1) * PAGE_SIZE_DEFAULT;

  const handleExport = () =>
    run(async () => {
      const result = await getThesisSubmission(
        campaignId,
        selectedWorks.map((work) => work.studentId),
        notOrdered,
      );
      if (result.ok) {
        saveThesisFile(result, `podannia-${campaignId}-${formatDate(new Date())}.docx`);
      }
      return result;
    });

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
                  checked={ready.length > 0 && selectedWorks.length === ready.length}
                  disabled={ready.length === 0}
                  onCheckedChange={(checked) =>
                    setSelected(checked === true ? ready.map((work) => work.studentId) : [])
                  }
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
                    checked={selected.includes(work.studentId)}
                    disabled={!isTopicReady(work)}
                    onCheckedChange={() => setSelected((current) => toggle(current, work.studentId))}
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
                <Show when={work.topic.state === 'Ordered'}>
                  <Description className="my-0 text-xs">
                    {t('order-ref', { number: work.topic.orderNumber ?? '', date: formatDate(work.topic.orderDate) })}
                  </Description>
                </Show>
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
        <PaginationWithLinks
          page={page}
          pageSize={PAGE_SIZE_DEFAULT}
          totalCount={works.length}
          pageSearchParam={PAGE_PARAMS.topics}
        />
      </Show>
      <TopicDialog campaignId={campaignId} work={topicTarget} onClose={() => setTopicTarget(null)} />
      <OrderDialog
        campaignId={campaignId}
        works={orderTargets}
        onClose={() => setOrderTargets([])}
        onDone={() => {
          setOrderTargets([]);
          setSelected([]);
        }}
      />
    </>
  );
};
