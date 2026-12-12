'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { deleteThesisBoard, placeThesisDefence, removeThesisDefence } from '@/actions/thesis.actions';
import { Description, Heading4, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { usePagination } from '@/hooks/use-pagination';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import { ThesisActionResult, ThesisBoard, ThesisCampaignItem, ThesisWorkSummary } from '@/types/models/thesis';

import { AdmissionBadge } from './admission-badge';
import { BoardForm } from './board-form';
import { DefenceDialog } from './defence-dialog';
import { StudentLink } from './student-link';

interface Props {
  campaignId: number;
  studyYear: number;
  boards: ThesisBoard[];
  works: ThesisWorkSummary[];
  items: ThesisCampaignItem[];
  /** The coordinator of an active campaign. */
  canManage: boolean;
}

/** The tab «ЕК і захист»: the boards, the queue of each session day and the students not yet in a queue. */
export const BoardsPanel = ({ campaignId, studyYear, boards, works, items, canManage }: Props) => {
  const t = useTranslations('private.thesislecturer.boards');
  const tDefence = useTranslations('private.thesislecturer.defence');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [editing, setEditing] = useState<ThesisBoard | null>(null);
  const [day, setDay] = useState<{ boardId: number; date: string } | null>(
    boards[0]?.dates[0] ? { boardId: boards[0].id, date: boards[0].dates[0] } : null,
  );
  const [target, setTarget] = useState<ThesisWorkSummary | null>(null);
  const [busy, setBusy] = useState(false);

  const waiting = works.filter((work) => !work.defence && work.inStudyPlan !== false);
  const { paginatedItems, page } = usePagination(PAGE_SIZE_DEFAULT, waiting);
  const queue = day
    ? works
        .filter((work) => work.defence?.boardId === day.boardId && work.defence.date === day.date)
        .sort((a, b) => a.defence!.position - b.defence!.position)
    : [];

  const run = async (action: () => Promise<ThesisActionResult>, done: string) => {
    setBusy(true);
    try {
      const result = await action();
      if (result.ok) {
        toast({ title: done });
      } else {
        toast({ title: tErrors(result.code, { count: result.count ?? 0 }), variant: 'destructive' });
      }
    } catch {
      errorToast();
    } finally {
      setBusy(false);
    }
  };

  const queuedOn = (boardId: number, date: string) =>
    works.filter((work) => work.defence?.boardId === boardId && work.defence.date === date).length;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <Heading4 className="my-0">{t('title')}</Heading4>
        <Show when={canManage}>
          <BoardForm campaignId={campaignId} studyYear={studyYear} board={editing} onDone={() => setEditing(null)} />
        </Show>
        {boards.length === 0 ? (
          <Paragraph className="my-0 text-sm text-neutral-600">{t('empty')}</Paragraph>
        ) : (
          <ul className="flex flex-col gap-3">
            {boards.map((board) => (
              <li key={board.id} className="rounded-xl border border-neutral-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Paragraph className="my-0 font-semibold">
                    {tDefence('board-name', { number: board.number })}
                  </Paragraph>
                  <Show when={canManage}>
                    <div className="flex gap-2">
                      <Button size="small" variant="secondary" onClick={() => setEditing(board)}>
                        {t('edit')}
                      </Button>
                      <Button
                        size="small"
                        variant="tertiary"
                        disabled={busy}
                        onClick={() => run(() => deleteThesisBoard(campaignId, board.id), t('deleted'))}
                      >
                        {t('delete')}
                      </Button>
                    </div>
                  </Show>
                </div>
                {board.members && (
                  <Paragraph className="my-1 text-sm whitespace-pre-line text-neutral-600">
                    {t('members-value', { members: board.members })}
                  </Paragraph>
                )}
                <div className="mt-2 flex flex-wrap gap-2">
                  {board.dates.map((date) => {
                    const selected = day?.boardId === board.id && day.date === date;
                    return (
                      <Button
                        key={date}
                        size="small"
                        variant={selected ? 'primary' : 'secondary'}
                        onClick={() => setDay({ boardId: board.id, date })}
                      >
                        {t('day-chip', { date: formatDate(date), count: queuedOn(board.id, date) })}
                      </Button>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
        )}
        <Description className="my-0">{t('dates-hint')}</Description>
      </div>

      <Show when={!!day}>
        <div className="flex flex-col gap-4">
          <Heading4 className="my-0">
            {day &&
              t('queue-title', {
                board: boards.find((board) => board.id === day.boardId)?.number ?? '',
                date: formatDate(day.date),
                count: queue.length,
              })}
          </Heading4>
          {queue.length === 0 ? (
            <Paragraph className="my-0 text-sm text-neutral-600">{t('queue-empty')}</Paragraph>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">№</TableHead>
                  <TableHead>{t('student')}</TableHead>
                  <TableHead>{t('topic')}</TableHead>
                  <TableHead>{t('supervisor')}</TableHead>
                  <Show when={canManage}>
                    <TableHead className="text-right">{t('actions')}</TableHead>
                  </Show>
                </TableRow>
              </TableHeader>
              <TableBody>
                {queue.map((work, index) => (
                  <TableRow key={work.studentId}>
                    <TableCell>{work.defence!.position}</TableCell>
                    <TableCell>
                      <StudentLink campaignId={campaignId} work={work} />
                      <Description className="my-0 text-xs">{work.groupName}</Description>
                    </TableCell>
                    <TableCell className="max-w-md whitespace-normal">{work.topic.uk ?? '—'}</TableCell>
                    <TableCell>{work.supervisorName ?? '—'}</TableCell>
                    <Show when={canManage}>
                      <TableCell className="text-right whitespace-nowrap">
                        <Button
                          size="small"
                          variant="tertiary"
                          disabled={busy || index === 0}
                          aria-label={t('up')}
                          onClick={() =>
                            run(
                              () =>
                                placeThesisDefence(
                                  campaignId,
                                  work.studentId,
                                  work.defence!.boardId,
                                  work.defence!.date,
                                  work.defence!.position - 1,
                                ),
                              t('moved'),
                            )
                          }
                        >
                          ↑
                        </Button>
                        <Button
                          size="small"
                          variant="tertiary"
                          disabled={busy || index === queue.length - 1}
                          aria-label={t('down')}
                          onClick={() =>
                            run(
                              () =>
                                placeThesisDefence(
                                  campaignId,
                                  work.studentId,
                                  work.defence!.boardId,
                                  work.defence!.date,
                                  work.defence!.position + 1,
                                ),
                              t('moved'),
                            )
                          }
                        >
                          ↓
                        </Button>
                        <Button size="small" variant="secondary" className="ml-2" onClick={() => setTarget(work)}>
                          {t('move')}
                        </Button>
                        <Button
                          size="small"
                          variant="tertiary"
                          className="ml-2"
                          disabled={busy}
                          onClick={() => run(() => removeThesisDefence(campaignId, work.studentId), t('removed'))}
                        >
                          {t('remove')}
                        </Button>
                      </TableCell>
                    </Show>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <Description className="my-0">{t('move-hint')}</Description>
        </div>
      </Show>

      <div className="flex flex-col gap-4">
        <Heading4 className="my-0">{t('waiting-title', { count: waiting.length })}</Heading4>
        {waiting.length === 0 ? (
          <Paragraph className="my-0 text-sm text-neutral-600">{t('waiting-empty')}</Paragraph>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('student')}</TableHead>
                  <TableHead>{t('supervisor')}</TableHead>
                  <TableHead>{t('admission')}</TableHead>
                  <Show when={canManage}>
                    <TableHead className="text-right">{t('actions')}</TableHead>
                  </Show>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedItems.map((work) => (
                  <TableRow key={work.studentId}>
                    <TableCell>
                      <StudentLink campaignId={campaignId} work={work} />
                      <Description className="my-0 text-xs">{work.groupName}</Description>
                    </TableCell>
                    <TableCell>{work.supervisorName ?? '—'}</TableCell>
                    <TableCell className="max-w-sm whitespace-normal">
                      {work.admission ? <AdmissionBadge admission={work.admission} items={items} withMissing /> : '—'}
                    </TableCell>
                    <Show when={canManage}>
                      <TableCell className="text-right">
                        <Button
                          size="small"
                          variant="secondary"
                          disabled={boards.length === 0 || work.admission?.admitted === false}
                          onClick={() => setTarget(work)}
                        >
                          {t('place')}
                        </Button>
                      </TableCell>
                    </Show>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Show when={waiting.length > PAGE_SIZE_DEFAULT}>
              <PaginationWithLinks page={page} pageSize={PAGE_SIZE_DEFAULT} totalCount={waiting.length} />
            </Show>
          </>
        )}
        <Description className="my-0">{t('waiting-hint')}</Description>
      </div>

      <DefenceDialog campaignId={campaignId} boards={boards} work={target} onClose={() => setTarget(null)} />
    </div>
  );
};
