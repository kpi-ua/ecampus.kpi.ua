'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { placeThesisDefence } from '@/actions/thesis.actions';
import { Paragraph } from '@/components/typography';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatDate } from '@/lib/utils';
import { ThesisBoard, ThesisWorkSummary } from '@/types/models/thesis';

import { FormDialog } from './form-dialog';

interface Props {
  campaignId: number;
  boards: ThesisBoard[];
  work: ThesisWorkSummary | null;
  onClose: () => void;
}

/** Puts a student at the end of a board's day, or moves them to another day or board. */
export const DefenceDialog = ({ campaignId, boards, work, onClose }: Props) => {
  const t = useTranslations('private.thesislecturer.defence');

  const formSchema = z.object({ boardId: z.string().min(1), date: z.string().min(1) });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { boardId: '', date: '' } });
  const [boardId, date] = useWatch({ control: form.control, name: ['boardId', 'date'] });
  const board = boards.find((candidate) => String(candidate.id) === boardId);

  return (
    <FormDialog
      open={!!work}
      form={form}
      values={{ boardId: work?.defence ? String(work.defence.boardId) : '', date: work?.defence?.date ?? '' }}
      title={work?.defence ? t('move-title') : t('place-title')}
      description={work && t('dialog-description', { student: work.fullName, group: work.groupName })}
      submit={t('submit')}
      done={t('placed')}
      onSubmit={(values) => placeThesisDefence(campaignId, work!.studentId, Number(values.boardId), values.date, null)}
      onClose={onClose}
      submitDisabled={!board || !date}
    >
      <FormField
        control={form.control}
        name="boardId"
        render={({ field }) => (
          <FormItem className="gap-1">
            <FormLabel>{t('board')}</FormLabel>
            <Select
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value);
                form.setValue('date', '');
              }}
            >
              <FormControl>
                <SelectTrigger variant="small" className="w-full">
                  <SelectValue placeholder={t('board-placeholder')} />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {boards.map((candidate) => (
                  <SelectItem key={candidate.id} value={String(candidate.id)}>
                    {t('board-name', { number: candidate.number })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="date"
        render={({ field }) => (
          <FormItem className="gap-1">
            <FormLabel>{t('day')}</FormLabel>
            <Select value={field.value} onValueChange={field.onChange} disabled={!board}>
              <FormControl>
                <SelectTrigger variant="small" className="w-full">
                  <SelectValue placeholder={t('day-placeholder')} />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {board?.dates.map((day) => (
                  <SelectItem key={day} value={day}>
                    {formatDate(day)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
      <Paragraph className="my-0 text-sm text-neutral-600">{t('at-end')}</Paragraph>
    </FormDialog>
  );
};
