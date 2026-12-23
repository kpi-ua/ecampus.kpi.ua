'use client';

import { useTranslations } from 'next-intl';
import { sort } from 'radash';

import { placeThesisDefence, removeThesisDefence } from '@/actions/thesis.actions';
import { useThesisAction } from '@/components/thesis/hooks';
import { Description, Heading4, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { formatDate } from '@/lib/utils';
import { ThesisDefenceDay, ThesisWorkSummary } from '@/types/models/thesis';

import { isDefenceOn } from '../utils/is-defence-on';
import { StudentCell, SupervisorCell, TopicCell } from './work-cells';

interface Props {
  campaignId: number;
  boardNumber: string;
  day: ThesisDefenceDay;
  works: ThesisWorkSummary[];
  canManage: boolean;
  /** Opens the choice of another day or board. */
  onMove: (work: ThesisWorkSummary) => void;
}

/** The queue of one session day, in the order of the defences. */
export const DefenceQueue = ({ campaignId, boardNumber, day, works, canManage, onMove }: Props) => {
  const t = useTranslations('private.thesislecturer.boards');
  const { runAction, pending } = useThesisAction();

  const queue = sort(
    works.flatMap((work) => (isDefenceOn(work.defence, day) ? [{ work, position: work.defence.position }] : [])),
    ({ position }) => position,
  );

  const handlePositionChange = (studentId: number, position: number) =>
    runAction(() => placeThesisDefence(campaignId, studentId, day.boardId, day.date, position), {
      success: t('moved'),
    });

  const handleRemove = (studentId: number) =>
    runAction(() => removeThesisDefence(campaignId, studentId), { success: t('removed') });

  return (
    <div className="flex flex-col gap-4">
      <Heading4 className="my-0">
        {t('queue-title', { board: boardNumber, date: formatDate(day.date), count: queue.length })}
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
            {queue.map(({ work, position }, index) => (
              <TableRow key={work.studentId}>
                <TableCell>{position}</TableCell>
                <StudentCell campaignId={campaignId} work={work} />
                <TopicCell work={work} withState={false} />
                <SupervisorCell work={work} />
                <Show when={canManage}>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button
                      size="small"
                      variant="tertiary"
                      disabled={pending || index === 0}
                      aria-label={t('up')}
                      onClick={() => handlePositionChange(work.studentId, position - 1)}
                    >
                      ↑
                    </Button>
                    <Button
                      size="small"
                      variant="tertiary"
                      disabled={pending || index === queue.length - 1}
                      aria-label={t('down')}
                      onClick={() => handlePositionChange(work.studentId, position + 1)}
                    >
                      ↓
                    </Button>
                    <Button
                      size="small"
                      variant="secondary"
                      className="ml-2"
                      disabled={pending}
                      onClick={() => onMove(work)}
                    >
                      {t('move')}
                    </Button>
                    <Button
                      size="small"
                      variant="tertiary"
                      className="ml-2"
                      disabled={pending}
                      onClick={() => handleRemove(work.studentId)}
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
  );
};
