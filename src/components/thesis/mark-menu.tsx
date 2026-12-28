'use client';

import { useTranslations } from 'next-intl';

import { setThesisMark } from '@/actions/thesis.actions';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ThesisMarkState } from '@/types/models/thesis';

import { useThesisAction } from './hooks';

interface Props {
  campaignId: number;
  studentId: number;
  itemKey: string;
  /** The states the viewer may give the item. */
  states: ThesisMarkState[];
  label?: string;
  /** Opens the dialog of a return, which needs a comment; one dialog serves all the menus of a table. */
  onReturn: () => void;
}

export const MarkMenu = ({ campaignId, studentId, itemKey, states, label, onReturn }: Props) => {
  const t = useTranslations('private.thesislecturer.mark');
  const { runAction, pending } = useThesisAction();

  if (states.length === 0) {
    return null;
  }

  const handleSelect = (state: ThesisMarkState) => {
    if (state === 'Returned') {
      onReturn();
      return;
    }
    void runAction(() => setThesisMark(campaignId, studentId, itemKey, state, null), { success: t('done') });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="small" loading={pending}>
          {label ?? t('open')}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {states.map((state) => (
          <DropdownMenuItem key={state} onSelect={() => handleSelect(state)}>
            {t(`action.${state}`)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
