'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { saveThesisBoard } from '@/actions/thesis.actions';
import { Heading5, Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { ThesisBoard } from '@/types/models/thesis';

import { MAX_BOARD_MEMBERS_LENGTH, MAX_BOARD_NUMBER_LENGTH } from '../constants';

interface Props {
  campaignId: number;
  /** The first year of the academic year: the session days belong to it (R5). */
  studyYear: number;
  /** The board being changed; null for a new one. */
  board: ThesisBoard | null;
  onDone: () => void;
}

export const BoardForm = ({ campaignId, studyYear, board, onDone }: Props) => {
  const t = useTranslations('private.thesislecturer.boards');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [number, setNumber] = useState('');
  const [members, setMembers] = useState('');
  const [dates, setDates] = useState<string[]>([]);
  const [day, setDay] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNumber(board?.number ?? '');
    setMembers(board?.members ?? '');
    setDates(board?.dates ?? []);
    setDay('');
    setError(null);
  }, [board]);

  const min = `${studyYear}-09-01`;
  const max = `${studyYear + 1}-08-31`;

  const addDay = () => {
    if (day && !dates.includes(day)) {
      setDates([...dates, day].sort());
    }
    setDay('');
  };

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      const result = await saveThesisBoard(campaignId, board?.id ?? null, {
        number: number.trim(),
        members: members.trim() || null,
        dates,
      });
      if (result.ok) {
        toast({ title: t('saved') });
        if (!board) {
          setNumber('');
          setMembers('');
          setDates([]);
        }
        onDone();
      } else {
        setError(tErrors(result.code, { count: result.count ?? 0 }));
      }
    } catch {
      errorToast();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4">
      <Heading5 className="my-0">{board ? t('edit-title', { number: board.number }) : t('add-title')}</Heading5>
      <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
        <div className="flex flex-col gap-1">
          <Label htmlFor="board-number">{t('number')}</Label>
          <Input
            id="board-number"
            value={number}
            maxLength={MAX_BOARD_NUMBER_LENGTH}
            onChange={(e) => setNumber(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="board-members">{t('members')}</Label>
          <Textarea
            id="board-members"
            rows={2}
            value={members}
            maxLength={MAX_BOARD_MEMBERS_LENGTH}
            placeholder={t('members-placeholder')}
            onChange={(e) => setMembers(e.target.value)}
          />
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="board-day">{t('dates')}</Label>
        <div className="flex flex-wrap items-center gap-2">
          {dates.map((date) => (
            <Badge key={date} variant="blue" className="gap-1">
              {formatDate(date)}
              <button
                type="button"
                className="ml-1"
                onClick={() => setDates(dates.filter((candidate) => candidate !== date))}
                aria-label={t('remove-date', { date: formatDate(date) })}
              >
                ×
              </button>
            </Badge>
          ))}
          <Input
            id="board-day"
            type="date"
            className="w-44"
            min={min}
            max={max}
            value={day}
            onChange={(e) => setDay(e.target.value)}
          />
          <Button type="button" variant="secondary" size="small" disabled={!day} onClick={addDay}>
            {t('add-date')}
          </Button>
        </div>
        <Paragraph className="my-0 text-xs text-neutral-600">{t('dates-hint')}</Paragraph>
      </div>
      {error && <Paragraph className="my-0 text-sm text-status-danger-300">{error}</Paragraph>}
      <div className="flex gap-2">
        <Button size="small" loading={saving} disabled={!number.trim() || dates.length === 0} onClick={submit}>
          {board ? t('save') : t('add')}
        </Button>
        {board && (
          <Button size="small" variant="secondary" disabled={saving} onClick={onDone}>
            {t('cancel')}
          </Button>
        )}
      </div>
    </div>
  );
};
