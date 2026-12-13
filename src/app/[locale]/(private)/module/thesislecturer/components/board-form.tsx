'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { saveThesisBoard } from '@/actions/thesis.actions';
import { Heading5, Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/utils';
import { ThesisBoard } from '@/types/models/thesis';

import { MAX_BOARD_MEMBERS_LENGTH, MAX_BOARD_NUMBER_LENGTH } from '../constants';
import { useThesisFormSubmit } from '../hooks';

interface Props {
  campaignId: number;
  /** The first year of the academic year: the session days belong to it (R5). */
  studyYear: number;
  /** The board being changed; null for a new one. */
  board: ThesisBoard | null;
  onDone: () => void;
}

const valuesOf = (board: ThesisBoard | null) => ({
  number: board?.number ?? '',
  members: board?.members ?? '',
  dates: board?.dates ?? [],
});

export const BoardForm = ({ campaignId, studyYear, board, onDone }: Props) => {
  const t = useTranslations('private.thesislecturer.boards');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const [day, setDay] = useState('');

  const formSchema = z.object({
    number: z
      .string()
      .trim()
      .min(1, { message: tErrors('BOARD_NUMBER') })
      .max(MAX_BOARD_NUMBER_LENGTH, { message: tErrors('BOARD_NUMBER') }),
    members: z
      .string()
      .trim()
      .max(MAX_BOARD_MEMBERS_LENGTH, { message: tErrors('MEMBERS_LENGTH') }),
    dates: z.array(z.string()).min(1, { message: tErrors('BOARD_DATES') }),
  });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: valuesOf(board) });
  const [number, dates] = useWatch({ control: form.control, name: ['number', 'dates'] });

  useEffect(() => {
    form.reset(valuesOf(board));
    setDay('');
  }, [board, form]);

  const handleSubmit = useThesisFormSubmit(
    form,
    (values) =>
      saveThesisBoard(campaignId, board?.id ?? null, {
        number: values.number,
        members: values.members || null,
        dates: values.dates,
      }),
    t('saved'),
    () => {
      if (!board) {
        form.reset(valuesOf(null));
      }
      onDone();
    },
  );

  const addDay = () => {
    if (day && !dates.includes(day)) {
      form.setValue('dates', [...dates, day].sort());
    }
    setDay('');
  };

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4">
        <Heading5 className="my-0">{board ? t('edit-title', { number: board.number }) : t('add-title')}</Heading5>
        <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
          <FormField
            control={form.control}
            name="number"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel>{t('number')}</FormLabel>
                <FormControl>
                  <Input maxLength={MAX_BOARD_NUMBER_LENGTH} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="members"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel>{t('members')}</FormLabel>
                <FormControl>
                  <Textarea
                    rows={2}
                    maxLength={MAX_BOARD_MEMBERS_LENGTH}
                    placeholder={t('members-placeholder')}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
                  onClick={() =>
                    form.setValue(
                      'dates',
                      dates.filter((candidate) => candidate !== date),
                    )
                  }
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
              min={`${studyYear}-09-01`}
              max={`${studyYear + 1}-08-31`}
              value={day}
              onChange={(e) => setDay(e.target.value)}
            />
            <Button type="button" variant="secondary" size="small" disabled={!day} onClick={addDay}>
              {t('add-date')}
            </Button>
          </div>
          <Paragraph className="my-0 text-xs text-neutral-600">{t('dates-hint')}</Paragraph>
        </div>
        {form.formState.errors.root && (
          <Paragraph className="my-0 text-sm text-status-danger-300">{form.formState.errors.root.message}</Paragraph>
        )}
        <div className="flex gap-2">
          <Button
            type="submit"
            size="small"
            loading={form.formState.isSubmitting}
            disabled={!number.trim() || dates.length === 0}
          >
            {board ? t('save') : t('add')}
          </Button>
          {board && (
            <Button
              type="button"
              size="small"
              variant="secondary"
              disabled={form.formState.isSubmitting}
              onClick={onDone}
            >
              {t('cancel')}
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
};
