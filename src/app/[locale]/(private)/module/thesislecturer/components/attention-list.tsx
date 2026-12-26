'use client';

import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { select } from 'radash';
import { useMemo, useState } from 'react';

import { useGetItemName } from '@/components/thesis/hooks';
import { findMark, getMarkState, indexMarks } from '@/components/thesis/utils/marks';
import { Description, Heading4, Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { ThesisCampaignItem, ThesisStudentMark, ThesisWorkSummary } from '@/types/models/thesis';

import { daysSince } from '../utils/days-since';
import { StudentCell, SupervisorCell } from './work-cells';

const COLLAPSED_COUNT = 10;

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
 * closed by themselves, 4.1), items past their deadline and items returned for rework. A deadline only
 * guides (3.1), so an overdue item blocks nothing; it is listed so the department can act.
 */
export const AttentionList = ({ campaignId, works, items, marks }: Props) => {
  const t = useTranslations('private.thesislecturer.attention');
  const getItemName = useGetItemName();
  const [showAll, setShowAll] = useState(false);

  const rows = useMemo(() => {
    const markIndex = indexMarks(marks);
    const getState = (work: ThesisWorkSummary, item: ThesisCampaignItem) =>
      getMarkState(findMark(markIndex, work.studentId, item.key));
    const today = dayjs();

    return works
      .map((work) => {
        const reasons: Reason[] = [];
        if (!work.inStudyPlan) {
          reasons.push({ key: 'not-in-plan' });
        } else {
          if (work.assignmentState === 'Pending' && work.appliedAt) {
            reasons.push({ key: 'pending', items: t('waiting', { days: daysSince(work.appliedAt) }) });
          }
          const overdue = select(
            items,
            getItemName,
            (item) =>
              !!item.deadline &&
              dayjs(item.deadline).isBefore(today, 'day') &&
              ['NotDone', 'Returned'].includes(getState(work, item)),
          );
          if (overdue.length > 0) {
            reasons.push({ key: 'overdue', items: overdue.join(', ') });
          }
          const returned = select(items, getItemName, (item) => getState(work, item) === 'Returned');
          if (returned.length > 0) {
            reasons.push({ key: 'returned', items: returned.join(', ') });
          }
        }
        return { work, reasons };
      })
      .filter((row) => row.reasons.length > 0);
  }, [works, items, marks, getItemName, t]);

  return (
    <Card className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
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
              {(showAll ? rows : rows.slice(0, COLLAPSED_COUNT)).map(({ work, reasons }) => (
                <TableRow key={work.studentId}>
                  <StudentCell campaignId={campaignId} work={work} />
                  <SupervisorCell work={work} />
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
          <Show when={rows.length > COLLAPSED_COUNT}>
            <Button variant="tertiary" size="small" className="mt-2" onClick={() => setShowAll(!showAll)}>
              {showAll ? t('show-less') : t('show-all', { count: rows.length })}
            </Button>
          </Show>
        </>
      )}
    </Card>
  );
};
