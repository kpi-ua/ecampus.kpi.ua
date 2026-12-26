'use client';

import { useTranslations } from 'next-intl';

import { deleteThesisBoard } from '@/actions/thesis.actions';
import { useThesisAction } from '@/components/thesis/hooks';
import { Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Show } from '@/components/utils/show';
import { formatDate } from '@/lib/utils';
import { ThesisBoard, ThesisDefenceDay, ThesisWorkSummary } from '@/types/models/thesis';

import { isDefenceOn } from '../utils/is-defence-on';

interface Props {
  campaignId: number;
  boards: ThesisBoard[];
  works: ThesisWorkSummary[];
  /** The day whose queue is shown. */
  day: ThesisDefenceDay | null;
  canManage: boolean;
  onPickDay: (day: ThesisDefenceDay) => void;
  onEdit: (board: ThesisBoard) => void;
}

export const BoardsList = ({ campaignId, boards, works, day, canManage, onPickDay, onEdit }: Props) => {
  const t = useTranslations('private.thesislecturer.boards');
  const tDefence = useTranslations('private.thesislecturer.defence');
  const { runAction, pending, isPending } = useThesisAction();

  if (boards.length === 0) {
    return <Paragraph className="my-0 text-sm text-neutral-600">{t('empty')}</Paragraph>;
  }

  const handleDelete = (boardId: number) =>
    runAction(() => deleteThesisBoard(campaignId, boardId), { key: String(boardId), success: t('deleted') });

  return (
    <ul className="flex flex-col gap-3">
      {boards.map((board) => (
        <li key={board.id} className="rounded-xl border border-neutral-200 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Paragraph className="my-0 font-semibold">{tDefence('board-name', { number: board.number })}</Paragraph>
            <Show when={canManage}>
              <div className="flex gap-2">
                <Button size="small" variant="secondary" onClick={() => onEdit(board)}>
                  {t('edit')}
                </Button>
                <Button
                  size="small"
                  variant="tertiary"
                  loading={isPending(String(board.id))}
                  disabled={pending}
                  onClick={() => handleDelete(board.id)}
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
            {board.dates.map((date) => (
              <Button
                key={date}
                size="small"
                variant={day?.boardId === board.id && day.date === date ? 'primary' : 'secondary'}
                onClick={() => onPickDay({ boardId: board.id, date })}
              >
                {t('day-chip', {
                  date: formatDate(date),
                  count: works.filter((work) => isDefenceOn(work.defence, { boardId: board.id, date })).length,
                })}
              </Button>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
};
