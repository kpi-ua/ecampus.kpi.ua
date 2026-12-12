'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { addThesisNote, deleteThesisNote, updateThesisNote } from '@/actions/thesis.actions';
import { Description, Heading4, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { ThesisActionResult, ThesisNote } from '@/types/models/thesis';

import { MAX_NOTE_LENGTH } from '../constants';

interface Props {
  campaignId: number;
  studentId: number;
  notes: ThesisNote[];
  canWrite: boolean;
}

/** The supervisor's notes on the work: only their author reads them. */
export const NotesPanel = ({ campaignId, studentId, notes, canWrite }: Props) => {
  const t = useTranslations('private.thesislecturer.notes');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState<{ id: number; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<ThesisActionResult>, done: string, onDone: () => void) => {
    setBusy(true);
    try {
      const result = await action();
      if (result.ok) {
        toast({ title: done });
        onDone();
      } else {
        toast({ title: tErrors(result.code, { count: result.count ?? 0 }), variant: 'destructive' });
      }
    } catch {
      errorToast();
    } finally {
      setBusy(false);
    }
  };

  const tooLong = (text: string) => text.trim().length > MAX_NOTE_LENGTH;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Heading4 className="mt-0 mb-1">{t('title')}</Heading4>
        <Description className="my-0">{t('private')}</Description>
      </div>
      {canWrite && (
        <div className="flex flex-col gap-2">
          <Textarea rows={3} value={draft} placeholder={t('placeholder')} onChange={(e) => setDraft(e.target.value)} />
          {tooLong(draft) && (
            <Paragraph className="my-0 text-sm text-status-danger-300">
              {t('too-long', { max: MAX_NOTE_LENGTH })}
            </Paragraph>
          )}
          <div>
            <Button
              size="small"
              loading={busy && !editing}
              disabled={!draft.trim() || tooLong(draft) || busy}
              onClick={() =>
                run(
                  () => addThesisNote(campaignId, studentId, draft.trim()),
                  t('added'),
                  () => setDraft(''),
                )
              }
            >
              {t('add')}
            </Button>
          </div>
        </div>
      )}
      {notes.length === 0 ? (
        <Paragraph className="my-0 text-sm text-neutral-600">{t('empty')}</Paragraph>
      ) : (
        <ul className="flex flex-col gap-4">
          {notes.map((note) => (
            <li key={note.id} className="border-l-2 border-neutral-200 pl-3">
              <Paragraph className="my-0 text-xs text-neutral-600">
                {formatDate(note.createdAt)}
                {note.updatedAt && ` · ${t('edited', { date: formatDate(note.updatedAt) })}`}
              </Paragraph>
              {editing?.id === note.id ? (
                <div className="mt-1 flex flex-col gap-2">
                  <Textarea
                    rows={3}
                    value={editing.text}
                    onChange={(e) => setEditing({ id: note.id, text: e.target.value })}
                  />
                  <div className="flex gap-2">
                    <Button
                      size="small"
                      loading={busy}
                      disabled={!editing.text.trim() || tooLong(editing.text)}
                      onClick={() =>
                        run(
                          () => updateThesisNote(campaignId, studentId, note.id, editing.text.trim()),
                          t('saved'),
                          () => setEditing(null),
                        )
                      }
                    >
                      {t('save')}
                    </Button>
                    <Button size="small" variant="secondary" disabled={busy} onClick={() => setEditing(null)}>
                      {t('cancel')}
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <Paragraph className="my-1 text-sm whitespace-pre-line">{note.text}</Paragraph>
                  {canWrite && (
                    <div className="flex gap-2">
                      <Button
                        size="small"
                        variant="tertiary"
                        disabled={busy}
                        onClick={() => setEditing({ id: note.id, text: note.text })}
                      >
                        {t('edit')}
                      </Button>
                      <Button
                        size="small"
                        variant="tertiary"
                        disabled={busy}
                        onClick={() =>
                          run(
                            () => deleteThesisNote(campaignId, studentId, note.id),
                            t('deleted'),
                            () => {},
                          )
                        }
                      >
                        {t('delete')}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
