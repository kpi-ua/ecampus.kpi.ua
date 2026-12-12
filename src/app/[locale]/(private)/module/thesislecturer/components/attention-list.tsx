'use client';

import dayjs from 'dayjs';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Description, Heading4, Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { ThesisCampaignItem, ThesisStudentMark, ThesisWorkSummary } from '@/types/models/thesis';

import { StudentLink } from './student-link';

const SHOWN = 10;

interface Reason {
  key: 'not-in-plan' | 'pending' | 'overdue' | 'returned';
  items?: string;
}

interface Props {
  campaignId: number;
  works: ThesisWorkSummary[];
  items: ThesisCampaignItem[];
  marks: ThesisStudentMark[];
}

/**
 * «Потребує уваги» (FR-10): students who left the study plan, applications awaiting a supervisor (they are never
 * closed by themselves, 4.1), items past their deadline and items returned for rework. A deadline only guides (3.1), so an overdue item blocks nothing; it is listed so the department can act.
 */
export const AttentionList = ({ campaignId, works, items, marks }: Props) => {
  const t = useTranslations('private.thesislecturer.attention');
  const locale = useLocale();
  const [all, setAll] = useState(false);

  const itemName = (item: ThesisCampaignItem) => (locale === 'en' ? item.nameEn : item.name);
  const states = new Map(marks.map(({ studentId, mark }) => [`${studentId}:${mark.itemKey}`, mark.state]));
  const stateOf = (work: ThesisWorkSummary, item: ThesisCampaignItem) =>
    states.get(`${work.studentId}:${item.key}`) ?? 'NotDone';
  const today = dayjs();

  const rows = works
    .map((work) => {
      const reasons: Reason[] = [];
      if (work.inStudyPlan === false) {
        reasons.push({ key: 'not-in-plan' });
      } else {
        if (work.assignmentState === 'Pending' && work.appliedAt) {
          reasons.push({ key: 'pending', items: t('waiting', { days: today.diff(dayjs(work.appliedAt), 'day') }) });
        }
        const overdue = items.filter(
          (item) =>
            item.deadline &&
            dayjs(item.deadline).isBefore(today, 'day') &&
            ['NotDone', 'Returned'].includes(stateOf(work, item)),
        );
        if (overdue.length > 0) {
          reasons.push({ key: 'overdue', items: overdue.map(itemName).join(', ') });
        }
        const returned = items.filter((item) => stateOf(work, item) === 'Returned');
        if (returned.length > 0) {
          reasons.push({ key: 'returned', items: returned.map(itemName).join(', ') });
        }
      }
      return { work, reasons };
    })
    .filter((row) => row.reasons.length > 0);

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      <Heading4 className="mt-0 mb-1">{t('title', { count: rows.length })}</Heading4>
      <Description className="mt-0 mb-4">{t('description')}</Description>
      {rows.length === 0 ? (
        <Paragraph className="my-0 text-sm text-neutral-600">{t('empty')}</Paragraph>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('student')}</TableHead>
                <TableHead>{t('supervisor')}</TableHead>
                <TableHead>{t('reason')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(all ? rows : rows.slice(0, SHOWN)).map(({ work, reasons }) => (
                <TableRow key={work.studentId}>
                  <TableCell>
                    <StudentLink campaignId={campaignId} work={work} />
                    <Description className="my-0 text-xs">{work.groupName}</Description>
                  </TableCell>
                  <TableCell>{work.assignmentState === 'None' ? '—' : work.supervisorName}</TableCell>
                  <TableCell className="max-w-xl whitespace-normal">
                    {reasons.map((reason) => (
                      <div key={reason.key} className="mb-1 flex flex-wrap items-baseline gap-2">
                        <Badge variant={reason.key === 'not-in-plan' || reason.key === 'pending' ? 'orange' : 'red'}>
                          {t(`reasons.${reason.key}`)}
                        </Badge>
                        {reason.items && <span className="text-sm text-neutral-600">{reason.items}</span>}
                      </div>
                    ))}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Show when={rows.length > SHOWN}>
            <Button variant="tertiary" size="small" className="mt-2" onClick={() => setAll(!all)}>
              {all ? t('show-less') : t('show-all', { count: rows.length })}
            </Button>
          </Show>
        </>
      )}
    </div>
  );
};
