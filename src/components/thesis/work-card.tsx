'use client';

import { useTranslations } from 'next-intl';
import { group } from 'radash';
import { useState } from 'react';

import { reviewThesisTopic } from '@/actions/thesis.actions';
import { Description, Heading4, Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import { THESIS_ITEM_SECTIONS, ThesisCampaignItem, ThesisSupervisor, ThesisWorkCard } from '@/types/models/thesis';

import { AdmissionBadge } from './admission-badge';
import { AssignDialog } from './assign-dialog';
import { CommentDialog } from './comment-dialog';
import { MARK_BADGE } from './constants';
import { DefenceSummary } from './defence-summary';
import { useGetItemName, useThesisAction } from './hooks';
import { MarkMenu } from './mark-menu';
import { NotesPanel } from './notes-panel';
import { OrderReference } from './order-reference';
import { ReturnMarkDialog } from './return-mark-dialog';
import { TopicBadge } from './topic-badge';
import { TopicDialog } from './topic-dialog';
import { getAvailableMarkStates } from './utils/get-available-mark-states';
import { getMarkState, isItemClosed } from './utils/marks';
import { WorkHistory } from './work-history';

interface Props {
  card: ThesisWorkCard;
  /** For the coordinator's change of the supervisor; absent where it cannot be changed. */
  supervisors?: ThesisSupervisor[];
}

/** «Картка роботи»: one card for every role, with what the viewer may see and do. */
export const WorkCard = ({ card, supervisors }: Props) => {
  const t = useTranslations('private.thesislecturer.card');
  const tMark = useTranslations('private.thesislecturer.mark');
  const tWorks = useTranslations('private.thesislecturer.works');
  const tTopics = useTranslations('private.thesislecturer.topics');
  const tReview = useTranslations('private.thesislecturer.topic-review');
  const getItemName = useGetItemName();
  const { runAction, pending: agreeing } = useThesisAction();
  const [topicOpen, setTopicOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [returningTopic, setReturningTopic] = useState(false);
  const [itemToReturn, setItemToReturn] = useState<ThesisCampaignItem | null>(null);

  const { campaign, work, access } = card;
  const assigned = work.assignmentState === 'Assigned';
  const hint = access.canManage ? 'hint-coordinator' : card.notes ? 'hint-supervisor' : 'hint-viewer';
  const nearestItem = card.items.find(
    (item) => !isItemClosed(item) && item.item.deadline && item.item.deadline === card.nearestDeadline,
  );
  const rowsBySection = group(
    card.items.map((cardItem) => ({ cardItem, availableStates: getAvailableMarkStates(cardItem, access.canManage) })),
    ({ cardItem }) => cardItem.item.section,
  );

  const handleAgree = () =>
    runAction(() => reviewThesisTopic(campaign.id, work.studentId, true, null), { success: tReview('agreed') });

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
          <Heading4 className="mt-0 mb-2">{t('supervisor')}</Heading4>
          <Paragraph className="my-0">
            {assigned
              ? work.supervisorName
              : work.assignmentState === 'Pending'
                ? t('pending-supervisor', { name: work.supervisorName ?? '' })
                : t('no-supervisor')}
          </Paragraph>
          <Badge variant={assigned ? 'success' : 'neutral'} className="mt-2">
            {tWorks(`assignment.${work.assignmentState}`)}
          </Badge>
          <Show when={access.canManage && !!supervisors && work.inStudyPlan}>
            <div className="mt-4">
              <Button variant="secondary" size="small" onClick={() => setAssignOpen(true)}>
                {assigned ? tWorks('change') : tWorks('assign')}
              </Button>
            </div>
          </Show>
        </Card>
        <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
          <Heading4 className="mt-0 mb-2">{t('topic')}</Heading4>
          {work.topic.uk ? (
            <>
              <Paragraph className="my-0">{work.topic.uk}</Paragraph>
              <Paragraph className="my-1 text-sm text-neutral-600">{work.topic.en}</Paragraph>
            </>
          ) : (
            <Paragraph className="my-0 text-neutral-600">{t('no-topic')}</Paragraph>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <TopicBadge state={work.topic.state} />
            <OrderReference topic={work.topic} />
          </div>
          {work.topic.state === 'Returned' && work.topic.comment && (
            <Paragraph className="my-1 text-sm text-neutral-600">
              {t('topic-returned', { comment: work.topic.comment })}
            </Paragraph>
          )}
          <Show when={access.canManage && work.topic.state !== 'Ordered'}>
            <div className="mt-4">
              <Button variant="secondary" size="small" onClick={() => setTopicOpen(true)}>
                {work.topic.uk ? tTopics('edit') : tTopics('enter')}
              </Button>
            </div>
          </Show>
          <Show when={access.canProposeTopic}>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button variant="secondary" size="small" onClick={() => setTopicOpen(true)}>
                {tReview(work.topic.state === 'None' ? 'propose' : 'correct')}
              </Button>
              {campaign.topicDateEnd && (
                <span className="text-sm text-neutral-600">
                  {tReview('until', { date: formatDate(campaign.topicDateEnd) })}
                </span>
              )}
            </div>
          </Show>
          <Show when={access.canReviewTopic}>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="small" loading={agreeing} onClick={handleAgree}>
                {tReview('agree')}
              </Button>
              <Button variant="secondary" size="small" disabled={agreeing} onClick={() => setReturningTopic(true)}>
                {tReview('return')}
              </Button>
            </div>
          </Show>
        </Card>
      </div>

      <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
        <Paragraph className="my-0">
          {card.nearestDeadline
            ? t('nearest-deadline', {
                date: formatDate(card.nearestDeadline),
                item: nearestItem ? getItemName(nearestItem.item) : '',
              })
            : t('no-deadline')}
        </Paragraph>
      </Card>

      {THESIS_ITEM_SECTIONS.map((section) => {
        const rows = rowsBySection[section] ?? [];
        if (rows.length === 0) {
          return null;
        }
        const withActions = rows.some((row) => row.availableStates.length > 0);
        return (
          <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6" key={section}>
            <Heading4 className="mt-0 mb-4">
              {t(`section.${section}`)}{' '}
              <span className="text-base font-normal text-neutral-600">
                {t('done-of', { done: rows.filter((row) => isItemClosed(row.cardItem)).length, total: rows.length })}
              </span>
            </Heading4>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('item')}</TableHead>
                  <TableHead>{t('deadline')}</TableHead>
                  <TableHead>{t('state')}</TableHead>
                  <TableHead>{t('last-mark')}</TableHead>
                  <Show when={withActions}>
                    <TableHead className="text-right">{t('actions')}</TableHead>
                  </Show>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map(({ cardItem: { item, mark }, availableStates }) => {
                  const state = getMarkState(mark);
                  return (
                    <TableRow key={item.key}>
                      <TableCell>
                        {getItemName(item)}
                        <Paragraph className="my-0 text-xs text-neutral-600">
                          {t(`marked-by.${item.markedBy}`)}
                          {item.required && ` · ${t('required')}`}
                        </Paragraph>
                      </TableCell>
                      <TableCell>{item.deadline ? formatDate(item.deadline) : EMPTY_VALUE}</TableCell>
                      <TableCell>
                        <Badge variant={MARK_BADGE[state]}>{tMark(`state.${state}`)}</Badge>
                        {state === 'Returned' && mark?.comment && (
                          <Paragraph className="my-1 text-xs text-neutral-600">{mark.comment}</Paragraph>
                        )}
                      </TableCell>
                      <TableCell>
                        {mark ? (
                          <>
                            {mark.markedByName}
                            <Paragraph className="my-0 text-xs text-neutral-600">{formatDate(mark.markedAt)}</Paragraph>
                          </>
                        ) : (
                          EMPTY_VALUE
                        )}
                      </TableCell>
                      <Show when={withActions}>
                        <TableCell className="text-right">
                          <MarkMenu
                            campaignId={campaign.id}
                            studentId={work.studentId}
                            itemKey={item.key}
                            states={availableStates}
                            onReturn={() => setItemToReturn(item)}
                          />
                        </TableCell>
                      </Show>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        );
      })}
      <Description className="my-0">{t(hint)}</Description>

      <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
        <Heading4 className="mt-0 mb-2">{t('defence')}</Heading4>
        <AdmissionBadge admission={work.admission} items={campaign.items} />
        <DefenceSummary defence={work.defence} className="my-2" />
      </Card>

      {card.notes && (
        <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
          <NotesPanel
            campaignId={campaign.id}
            studentId={work.studentId}
            notes={card.notes}
            canWrite={access.canWriteNotes}
          />
        </Card>
      )}

      <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
        <WorkHistory history={card.history} studentId={work.studentId} />
      </Card>

      {topicOpen && (
        <TopicDialog
          campaignId={campaign.id}
          work={work}
          propose={access.canProposeTopic}
          onClose={() => setTopicOpen(false)}
        />
      )}
      {returningTopic && (
        <CommentDialog
          title={tReview('return-title')}
          description={tReview('return-description', { student: work.fullName })}
          submit={tReview('return')}
          done={tReview('returned')}
          onSubmit={(comment) => reviewThesisTopic(campaign.id, work.studentId, false, comment)}
          onClose={() => setReturningTopic(false)}
        />
      )}
      {itemToReturn && (
        <ReturnMarkDialog
          campaignId={campaign.id}
          work={work}
          item={itemToReturn}
          onClose={() => setItemToReturn(null)}
        />
      )}
      {assignOpen && supervisors && (
        <AssignDialog
          campaignId={campaign.id}
          work={work}
          supervisors={supervisors}
          onClose={() => setAssignOpen(false)}
        />
      )}
    </div>
  );
};
