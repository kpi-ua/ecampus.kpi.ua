'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { addThesisNote, deleteThesisNote, updateThesisNote } from '@/actions/thesis.actions';
import { Description, Heading4, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/utils';
import { ThesisNote } from '@/types/models/thesis';

import { MAX_NOTE_LENGTH } from './constants';
import { useThesisAction } from './hooks';

interface Props {
  campaignId: number;
  studentId: number;
  notes: ThesisNote[];
  canWrite: boolean;
}

const isTooLong = (text: string) => text.trim().length > MAX_NOTE_LENGTH;

/** The supervisor's notes on the work: only their author reads them. */
export const NotesPanel = ({ campaignId, studentId, notes, canWrite }: Props) => {
  const t = useTranslations('private.thesislecturer.notes');
  const { runAction, pending, isPending } = useThesisAction();
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState<{ id: number; text: string } | null>(null);

  const handleAdd = async () => {
    const added = await runAction(() => addThesisNote(campaignId, studentId, draft.trim()), {
      key: 'add',
      success: t('added'),
    });
    if (added) {
      setDraft('');
    }
  };

  const handleSave = async () => {
    if (!editing) {
      return;
    }
    const saved = await runAction(() => updateThesisNote(campaignId, studentId, editing.id, editing.text.trim()), {
      key: 'save',
      success: t('saved'),
    });
    if (saved) {
      setEditing(null);
    }
  };

  const handleDelete = (noteId: number) =>
    runAction(() => deleteThesisNote(campaignId, studentId, noteId), {
      key: `delete-${noteId}`,
      success: t('deleted'),
    });

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Heading4 className="mt-0 mb-1">{t('title')}</Heading4>
        <Description className="my-0">{t('private')}</Description>
      </div>
      {canWrite && (
        <div className="flex flex-col gap-2">
          <Textarea
            rows={3}
            value={draft}
            placeholder={t('placeholder')}
            disabled={isPending('add')}
            onChange={(e) => setDraft(e.target.value)}
          />
          {isTooLong(draft) && (
            <Paragraph className="my-0 text-sm text-status-danger-300">
              {t('too-long', { max: MAX_NOTE_LENGTH })}
            </Paragraph>
          )}
          <div>
            <Button
              size="small"
              loading={isPending('add')}
              disabled={!draft.trim() || isTooLong(draft) || pending}
              onClick={handleAdd}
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
                    disabled={isPending('save')}
                    onChange={(e) => setEditing({ id: note.id, text: e.target.value })}
                  />
                  <div className="flex gap-2">
                    <Button
                      size="small"
                      loading={isPending('save')}
                      disabled={!editing.text.trim() || isTooLong(editing.text) || pending}
                      onClick={handleSave}
                    >
                      {t('save')}
                    </Button>
                    <Button size="small" variant="secondary" disabled={pending} onClick={() => setEditing(null)}>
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
                        disabled={pending}
                        onClick={() => setEditing({ id: note.id, text: note.text })}
                      >
                        {t('edit')}
                      </Button>
                      <Button
                        size="small"
                        variant="tertiary"
                        loading={isPending(`delete-${note.id}`)}
                        disabled={pending}
                        onClick={() => handleDelete(note.id)}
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
