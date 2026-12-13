'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { setThesisMark } from '@/actions/thesis.actions';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ThesisMarkState } from '@/types/models/thesis';

import { useThesisAction } from '../hooks';
import { CommentDialog } from './comment-dialog';

interface Props {
  campaignId: number;
  studentId: number;
  itemKey: string;
  options: ThesisMarkState[];
  /** For the dialog of a return, which always needs a comment. */
  studentName: string;
  itemName: string;
  label?: string;
}

export const MarkMenu = ({ campaignId, studentId, itemKey, options, studentName, itemName, label }: Props) => {
  const t = useTranslations('private.thesislecturer.mark');
  const { run, pending } = useThesisAction();
  const [returning, setReturning] = useState(false);

  if (options.length === 0) {
    return null;
  }

  const mark = (state: ThesisMarkState) => {
    if (state === 'Returned') {
      setReturning(true);
      return;
    }
    void run(() => setThesisMark(campaignId, studentId, itemKey, state, null), { success: t('done') });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" size="small" loading={pending}>
            {label ?? t('open')}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {options.map((state) => (
            <DropdownMenuItem key={state} onSelect={() => mark(state)}>
              {t(`action.${state}`)}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <CommentDialog
        open={returning}
        title={t('return-title')}
        description={t('return-description', { item: itemName, student: studentName })}
        label={t('comment')}
        submit={t('submit')}
        done={t('done')}
        onSubmit={(comment) => setThesisMark(campaignId, studentId, itemKey, 'Returned', comment)}
        onClose={() => setReturning(false)}
      />
    </>
  );
};
