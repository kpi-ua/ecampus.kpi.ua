'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Description, Heading4 } from '@/components/typography';
import { Show } from '@/components/utils/show';
import { ThesisBoard, ThesisCampaignItem, ThesisDefenceDay, ThesisWorkSummary } from '@/types/models/thesis';

import { BoardForm } from './board-form';
import { BoardsList } from './boards-list';
import { DefenceDialog } from './defence-dialog';
import { DefenceQueue } from './defence-queue';
import { WaitingList } from './waiting-list';

interface Props {
  campaignId: number;
  studyYear: number;
  boards: ThesisBoard[];
  works: ThesisWorkSummary[];
  items: ThesisCampaignItem[];
  /** The coordinator of an active campaign. */
  canManage: boolean;
}

const getFirstDay = ([board]: ThesisBoard[]): ThesisDefenceDay | null =>
  board?.dates[0] ? { boardId: board.id, date: board.dates[0] } : null;

/** The boards, the queue of the picked session day and the students not yet in a queue. */
export const BoardsPanel = ({ campaignId, studyYear, boards, works, items, canManage }: Props) => {
  const t = useTranslations('private.thesislecturer.boards');
  const [editing, setEditing] = useState<ThesisBoard | null>(null);
  const [pickedDay, setPickedDay] = useState<ThesisDefenceDay | null>(null);
  const [workToPlace, setWorkToPlace] = useState<ThesisWorkSummary | null>(null);

  const pickedBoard = boards.find((board) => board.id === pickedDay?.boardId);
  // The first day of the first board until a day is picked, and again when the picked one is gone.
  const day = pickedDay && pickedBoard?.dates.includes(pickedDay.date) ? pickedDay : getFirstDay(boards);
  const dayBoard = boards.find((board) => board.id === day?.boardId);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <Heading4 className="my-0">{t('title')}</Heading4>
        <Show when={canManage}>
          <BoardForm
            key={editing?.id ?? 'new'}
            campaignId={campaignId}
            studyYear={studyYear}
            board={editing}
            onDone={() => setEditing(null)}
          />
        </Show>
        <BoardsList
          campaignId={campaignId}
          boards={boards}
          works={works}
          day={day}
          canManage={canManage}
          onPickDay={setPickedDay}
          onEdit={setEditing}
        />
        <Description className="my-0">{t('dates-hint')}</Description>
      </div>
      {day && dayBoard && (
        <DefenceQueue
          campaignId={campaignId}
          boardNumber={dayBoard.number}
          day={day}
          works={works}
          canManage={canManage}
          onMove={setWorkToPlace}
        />
      )}
      <WaitingList
        campaignId={campaignId}
        works={works}
        items={items}
        canManage={canManage}
        canPlace={boards.length > 0}
        onPlace={setWorkToPlace}
      />
      {workToPlace && (
        <DefenceDialog
          campaignId={campaignId}
          boards={boards}
          work={workToPlace}
          onClose={() => setWorkToPlace(null)}
        />
      )}
    </div>
  );
};
