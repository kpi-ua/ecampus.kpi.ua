'use client';

import saveAs from 'file-saver';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { getThesisSubmission } from '@/actions/thesis.actions';
import { Description, Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { usePagination } from '@/hooks/use-pagination';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import { ThesisTopicState, ThesisWorkSummary } from '@/types/models/thesis';

import { READY_TOPIC_STATES } from '../constants';
import { OrderDialog } from './order-dialog';
import { StudentLink } from './student-link';
import { TopicDialog } from './topic-dialog';

interface Props {
  campaignId: number;
  works: ThesisWorkSummary[];
  /** Enters topics and orders: the coordinator of an active campaign. */
  canManage: boolean;
  /** Downloads the submission: the coordinator, also of a closed campaign. */
  canExport: boolean;
}

const TOPIC_BADGE: Record<ThesisTopicState, 'neutral' | 'blue' | 'orange' | 'success' | 'purple'> = {
  None: 'neutral',
  Proposed: 'blue',
  Returned: 'orange',
  Agreed: 'success',
  Ordered: 'purple',
};

const isReady = (work: ThesisWorkSummary) =>
  (READY_TOPIC_STATES as readonly ThesisTopicState[]).includes(work.topic.state);

export const TopicsTable = ({ campaignId, works, canManage, canExport }: Props) => {
  const t = useTranslations('private.thesislecturer.topics');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const { paginatedItems, page } = usePagination(PAGE_SIZE_DEFAULT, works);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [notOrdered, setNotOrdered] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [topicTarget, setTopicTarget] = useState<ThesisWorkSummary | null>(null);
  const [orderTargets, setOrderTargets] = useState<ThesisWorkSummary[]>([]);

  if (works.length === 0) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-neutral-600">{t('empty')}</Paragraph>;
  }

  const offset = (page - 1) * PAGE_SIZE_DEFAULT;
  const ready = works.filter(isReady);
  const selectedWorks = ready.filter((work) => selected.has(work.studentId));

  const toggle = (studentId: number, checked: boolean) => {
    setSelected((current) => {
      const next = new Set(current);
      if (checked) {
        next.add(studentId);
      } else {
        next.delete(studentId);
      }
      return next;
    });
  };

  const toggleAll = (checked: boolean) =>
    setSelected(checked ? new Set(ready.map((work) => work.studentId)) : new Set());

  const handleExport = async () => {
    setExporting(true);
    try {
      const result = await getThesisSubmission(
        campaignId,
        selectedWorks.map((work) => work.studentId),
        notOrdered,
      );
      if (result.ok) {
        saveAs(result.file, `podannia-${campaignId}-${formatDate(new Date())}.docx`);
      } else {
        toast({ title: tErrors(result.code, { count: result.count ?? 0 }), variant: 'destructive' });
      }
    } catch {
      errorToast();
    } finally {
      setExporting(false);
    }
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
                  checked={ready.length > 0 && selectedWorks.length === ready.length}
                  disabled={ready.length === 0}
                  onCheckedChange={(checked) => toggleAll(checked === true)}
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
                    checked={selected.has(work.studentId)}
                    disabled={!isReady(work)}
                    onCheckedChange={(checked) => toggle(work.studentId, checked === true)}
                    aria-label={work.fullName}
                  />
                </TableCell>
              </Show>
              <TableCell>{offset + index + 1}</TableCell>
              <TableCell>
                <StudentLink campaignId={campaignId} work={work} />
                <Description className="my-0 text-xs">{work.groupName}</Description>
              </TableCell>
              <TableCell>{work.assignmentState === 'Assigned' ? work.supervisorName : '—'}</TableCell>
              <TableCell className="max-w-md whitespace-normal">
                {work.topic.uk ?? '—'}
                <Show when={!!work.topic.en}>
                  <Description className="my-0 text-xs">{work.topic.en}</Description>
                </Show>
              </TableCell>
              <TableCell>
                <Badge variant={TOPIC_BADGE[work.topic.state]}>{t(`state-name.${work.topic.state}`)}</Badge>
                <Show when={work.topic.state === 'Ordered'}>
                  <Description className="my-0 text-xs">
                    {t('order-ref', { number: work.topic.orderNumber ?? '', date: formatDate(work.topic.orderDate) })}
                  </Description>
                </Show>
              </TableCell>
              <Show when={canManage}>
                <TableCell className="text-right whitespace-nowrap">
                  <Show when={work.topic.state !== 'Ordered' && work.inStudyPlan !== false}>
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
      <TopicDialog campaignId={campaignId} work={topicTarget} onClose={() => setTopicTarget(null)} />
      <OrderDialog
        campaignId={campaignId}
        works={orderTargets}
        onClose={() => setOrderTargets([])}
        onDone={() => {
          setOrderTargets([]);
          setSelected(new Set());
        }}
      />
    </>
  );
};
