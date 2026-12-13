'use client';

import { useTranslations } from 'next-intl';

import { Heading5, Paragraph } from '@/components/typography';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import { ThesisEvent } from '@/types/models/thesis';

import { AssignmentEventValue, parseEventValue, TopicEventValue } from '../utils/thesis-event';

interface Props {
  history: ThesisEvent[];
  /** Tells the student's own cancellation of an application from the supervisor's refusal. */
  studentId: number;
}

export const WorkHistory = ({ history, studentId }: Props) => {
  const t = useTranslations('private.thesislecturer.history');
  const tTopic = useTranslations('private.thesislecturer.topics.state-name');

  const topicText = (event: ThesisEvent) => {
    const before = parseEventValue<TopicEventValue>(event.oldValue);
    const after = parseEventValue<TopicEventValue>(event.newValue);
    if (!after) {
      return '';
    }
    if (after.state === 'Ordered') {
      const order = t('ordered', { number: after.orderNumber ?? '', date: formatDate(after.orderDate) });
      return before?.uk === after.uk ? `${order}, ${t('wording-kept')}` : `${order}: «${after.uk ?? ''}»`;
    }
    return before?.uk === after.uk
      ? tTopic(after.state)
      : t('topic', { topic: after.uk ?? '', state: tTopic(after.state) });
  };

  const assignmentText = (event: ThesisEvent) => {
    const before = parseEventValue<AssignmentEventValue>(event.oldValue);
    const after = parseEventValue<AssignmentEventValue>(event.newValue);
    if (!after) {
      return '';
    }
    if (after.state === 'Assigned') {
      const assigned = t('assigned', { name: after.supervisorName ?? EMPTY_VALUE });
      return after.byDepartment ? `${assigned}, ${t('by-department')}` : assigned;
    }
    if (after.state === 'Pending') {
      return t('pending', { name: after.supervisorName ?? EMPTY_VALUE });
    }
    if (before?.state === 'Pending') {
      return t(event.createdBy === studentId ? 'cancelled' : 'declined', {
        name: before.supervisorName ?? EMPTY_VALUE,
      });
    }
    return t('unassigned', { name: before?.supervisorName ?? EMPTY_VALUE });
  };

  const lists = [
    { key: 'topic', title: t('topic-title'), text: topicText },
    { key: 'assignment', title: t('assignment-title'), text: assignmentText },
  ];

  return (
    <div className="flex flex-col gap-6">
      {lists.map((list) => {
        const events = history.filter((event) => event.kind === list.key).reverse();
        return (
          <div key={list.key}>
            <Heading5 className="mt-0 mb-2">{list.title}</Heading5>
            {events.length === 0 ? (
              <Paragraph className="my-0 text-sm text-neutral-600">{t('empty')}</Paragraph>
            ) : (
              <ul className="flex flex-col gap-3">
                {events.map((event, index) => (
                  <li key={index} className="border-l-2 border-neutral-200 pl-3">
                    <Paragraph className="my-0 text-xs text-neutral-600">
                      {formatDate(event.createdAt)} · {event.imported ? t('imported') : event.createdByName}
                    </Paragraph>
                    <Paragraph className="my-0 text-sm">{list.text(event)}</Paragraph>
                    {event.comment && (
                      <Paragraph className="my-0 text-sm text-neutral-600">
                        {t('comment', { comment: event.comment })}
                      </Paragraph>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
};
