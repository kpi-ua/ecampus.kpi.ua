'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { reviewThesisTopic } from '@/actions/thesis.actions';
import { Description, Heading4, Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import {
  ThesisCampaignItem,
  ThesisCardItem,
  ThesisItemSection,
  ThesisSupervisor,
  ThesisWorkCard,
} from '@/types/models/thesis';

import { MARK_BADGE, TOPIC_BADGE } from '../constants';
import { markOptions } from '../utils/mark-options';
import { AdmissionBadge } from './admission-badge';
import { AssignDialog } from './assign-dialog';
import { CommentDialog } from './comment-dialog';
import { DefenceSummary } from './defence-summary';
import { MarkDialog, ReturnTarget } from './mark-dialog';
import { MarkMenu } from './mark-menu';
import { NotesPanel } from './notes-panel';
import { TopicDialog } from './topic-dialog';
import { WorkHistory } from './work-history';

const SECTIONS: ThesisItemSection[] = ['Progress', 'Admission'];

const isClosed = (item: ThesisCardItem) => item.mark?.state === 'Done' || item.mark?.state === 'NotNeeded';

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
  const tErrors = useTranslations('private.thesislecturer.errors');
  const locale = useLocale();
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [returnTarget, setReturnTarget] = useState<ReturnTarget | null>(null);
  const [topicOpen, setTopicOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [returning, setReturning] = useState(false);
  const [agreeing, setAgreeing] = useState(false);

  const { campaign, work, access } = card;
  const itemName = (item: ThesisCampaignItem) => (locale === 'en' ? item.nameEn : item.name);
  const assigned = work.assignmentState === 'Assigned';
  const hint = access.canManage ? 'hint-coordinator' : card.notes ? 'hint-supervisor' : 'hint-viewer';
  const nearest = card.items.find(
    (item) => !isClosed(item) && item.item.deadline && item.item.deadline === card.nearestDeadline,
  );

  const agree = async () => {
    setAgreeing(true);
    try {
      const result = await reviewThesisTopic(campaign.id, work.studentId, true, null);
      if (result.ok) {
        toast({ title: tReview('agreed') });
      } else {
        toast({ title: tErrors(result.code, { count: result.count ?? 0 }), variant: 'destructive' });
      }
    } catch {
      errorToast();
    } finally {
      setAgreeing(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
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
          <Show when={access.canManage && !!supervisors && work.inStudyPlan !== false}>
            <div className="mt-4">
              <Button variant="secondary" size="small" onClick={() => setAssignOpen(true)}>
                {assigned ? tWorks('change') : tWorks('assign')}
              </Button>
            </div>
          </Show>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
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
            <Badge variant={TOPIC_BADGE[work.topic.state]}>{tTopics(`state-name.${work.topic.state}`)}</Badge>
            {work.topic.state === 'Ordered' && work.topic.orderNumber && (
              <span className="text-sm text-neutral-600">
                {tTopics('order-ref', { number: work.topic.orderNumber, date: formatDate(work.topic.orderDate) })}
              </span>
            )}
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
              <Button size="small" loading={agreeing} onClick={agree}>
                {tReview('agree')}
              </Button>
              <Button variant="secondary" size="small" disabled={agreeing} onClick={() => setReturning(true)}>
                {tReview('return')}
              </Button>
            </div>
          </Show>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
        <Paragraph className="my-0">
          {card.nearestDeadline
            ? t('nearest-deadline', {
                date: formatDate(card.nearestDeadline),
                item: nearest ? itemName(nearest.item) : '',
              })
            : t('no-deadline')}
        </Paragraph>
      </div>

      {SECTIONS.map((section) => {
        const items = card.items.filter((item) => item.item.section === section);
        if (items.length === 0) {
          return null;
        }
        const withActions = items.some((item) => markOptions(item, access.canManage).length > 0);
        return (
          <div key={section} className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
            <Heading4 className="mt-0 mb-4">
              {t(`section.${section}`)}{' '}
              <span className="text-base font-normal text-neutral-600">
                {t('done-of', { done: items.filter(isClosed).length, total: items.length })}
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
                {items.map((item) => {
                  const state = item.mark?.state ?? 'NotDone';
                  return (
                    <TableRow key={item.item.key}>
                      <TableCell>
                        {itemName(item.item)}
                        <Paragraph className="my-0 text-xs text-neutral-600">
                          {t(`marked-by.${item.item.markedBy}`)}
                          {item.item.required && ` · ${t('required')}`}
                        </Paragraph>
                      </TableCell>
                      <TableCell>{item.item.deadline ? formatDate(item.item.deadline) : '—'}</TableCell>
                      <TableCell>
                        <Badge variant={MARK_BADGE[state]}>{tMark(`state.${state}`)}</Badge>
                        {state === 'Returned' && item.mark?.comment && (
                          <Paragraph className="my-1 text-xs text-neutral-600">{item.mark.comment}</Paragraph>
                        )}
                      </TableCell>
                      <TableCell>
                        {item.mark ? (
                          <>
                            {item.mark.markedByName}
                            <Paragraph className="my-0 text-xs text-neutral-600">
                              {formatDate(item.mark.markedAt)}
                            </Paragraph>
                          </>
                        ) : (
                          '—'
                        )}
                      </TableCell>
                      <Show when={withActions}>
                        <TableCell className="text-right">
                          <MarkMenu
                            campaignId={campaign.id}
                            studentId={work.studentId}
                            itemKey={item.item.key}
                            options={markOptions(item, access.canManage)}
                            onReturn={() =>
                              setReturnTarget({
                                studentId: work.studentId,
                                studentName: work.fullName,
                                itemKey: item.item.key,
                                itemName: itemName(item.item),
                              })
                            }
                          />
                        </TableCell>
                      </Show>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        );
      })}
      <Description className="my-0">{t(hint)}</Description>

      <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
        <Heading4 className="mt-0 mb-2">{t('defence')}</Heading4>
        <AdmissionBadge admission={work.admission} items={campaign.items} withMissing />
        <DefenceSummary defence={work.defence} className="my-2" />
      </div>

      {card.notes && (
        <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
          <NotesPanel
            campaignId={campaign.id}
            studentId={work.studentId}
            notes={card.notes}
            canWrite={access.canWriteNotes}
          />
        </div>
      )}

      <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
        <WorkHistory history={card.history} studentId={work.studentId} />
      </div>

      <MarkDialog campaignId={campaign.id} target={returnTarget} onClose={() => setReturnTarget(null)} />
      <TopicDialog
        campaignId={campaign.id}
        work={topicOpen ? work : null}
        propose={access.canProposeTopic}
        onClose={() => setTopicOpen(false)}
      />
      <CommentDialog
        open={returning}
        title={tReview('return-title')}
        description={tReview('return-description', { student: work.fullName })}
        submit={tReview('return')}
        done={tReview('returned')}
        onSubmit={(comment) => reviewThesisTopic(campaign.id, work.studentId, false, comment)}
        onClose={() => setReturning(false)}
      />
      {supervisors && (
        <AssignDialog
          campaignId={campaign.id}
          work={assignOpen ? work : null}
          supervisors={supervisors}
          onClose={() => setAssignOpen(false)}
        />
      )}
    </div>
  );
};
