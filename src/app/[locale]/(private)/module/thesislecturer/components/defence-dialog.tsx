'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { placeThesisDefence } from '@/actions/thesis.actions';
import { Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { ThesisBoard, ThesisWorkSummary } from '@/types/models/thesis';

interface Props {
  campaignId: number;
  boards: ThesisBoard[];
  work: ThesisWorkSummary | null;
  onClose: () => void;
}

/** Puts a student at the end of a board's day, or moves them to another day or board. */
export const DefenceDialog = ({ campaignId, boards, work, onClose }: Props) => {
  const t = useTranslations('private.thesislecturer.defence');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [boardId, setBoardId] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setBoardId(work?.defence ? String(work.defence.boardId) : '');
    setDate(work?.defence?.date ?? '');
    setError(null);
  }, [work]);

  const board = boards.find((candidate) => String(candidate.id) === boardId);

  const submit = async () => {
    if (!work || !board || !date) {
      return;
    }
    setSaving(true);
    try {
      const result = await placeThesisDefence(campaignId, work.studentId, board.id, date, null);
      if (result.ok) {
        toast({ title: t('placed') });
        onClose();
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
    <Dialog open={!!work} onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{work?.defence ? t('move-title') : t('place-title')}</DialogTitle>
          <DialogDescription>
            {work && t('dialog-description', { student: work.fullName, group: work.groupName })}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Label>{t('board')}</Label>
            <Select
              value={boardId}
              onValueChange={(value) => {
                setBoardId(value);
                setDate('');
              }}
            >
              <SelectTrigger variant="small" className="w-full">
                <SelectValue placeholder={t('board-placeholder')} />
              </SelectTrigger>
              <SelectContent>
                {boards.map((candidate) => (
                  <SelectItem key={candidate.id} value={String(candidate.id)}>
                    {t('board-name', { number: candidate.number })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <Label>{t('day')}</Label>
            <Select value={date} onValueChange={setDate} disabled={!board}>
              <SelectTrigger variant="small" className="w-full">
                <SelectValue placeholder={t('day-placeholder')} />
              </SelectTrigger>
              <SelectContent>
                {board?.dates.map((day) => (
                  <SelectItem key={day} value={day}>
                    {formatDate(day)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Paragraph className="my-0 text-sm text-neutral-600">{t('at-end')}</Paragraph>
          {error && <Paragraph className="my-0 text-sm text-status-danger-300">{error}</Paragraph>}
        </div>
        <DialogFooter className="gap-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            {t('cancel')}
          </Button>
          <Button loading={saving} disabled={!board || !date} onClick={submit}>
            {t('submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
