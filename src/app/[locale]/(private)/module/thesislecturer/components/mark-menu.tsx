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
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { ThesisMarkState } from '@/types/models/thesis';

interface Props {
  campaignId: number;
  studentId: number;
  itemKey: string;
  options: ThesisMarkState[];
  /** Opens the dialog for the comment that a return needs. */
  onReturn: () => void;
  label?: string;
}

export const MarkMenu = ({ campaignId, studentId, itemKey, options, onReturn, label }: Props) => {
  const t = useTranslations('private.thesislecturer.mark');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  if (options.length === 0) {
    return null;
  }

  const mark = async (state: ThesisMarkState) => {
    if (state === 'Returned') {
      onReturn();
      return;
    }
    setSaving(true);
    try {
      const result = await setThesisMark(campaignId, studentId, itemKey, state, null);
      if (result.ok) {
        toast({ title: t('done') });
      } else {
        toast({ title: tErrors(result.code, { count: result.count ?? 0 }), variant: 'destructive' });
      }
    } catch {
      errorToast();
    } finally {
      setSaving(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="small" loading={saving}>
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
  );
};
