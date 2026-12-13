'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';

import { applyThesisOrder } from '@/actions/thesis.actions';
import { Paragraph } from '@/components/typography';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/utils';
import { ThesisWorkSummary } from '@/types/models/thesis';

import { MAX_ORDER_NUMBER_LENGTH, MAX_TOPIC_LENGTH } from '../constants';
import { FormDialog } from './form-dialog';

const WORDINGS = ['uk', 'en'] as const;

interface Props {
  campaignId: number;
  /** The students of the order; the dialog is open while there are any. */
  works: ThesisWorkSummary[];
  onClose: () => void;
  onDone: () => void;
}

export const OrderDialog = ({ campaignId, works, onClose, onDone }: Props) => {
  const t = useTranslations('private.thesislecturer.order');

  const topic = z
    .string()
    .trim()
    .min(1, { message: t('validation.topic-required') })
    .max(MAX_TOPIC_LENGTH, { message: t('validation.topic-too-long', { max: MAX_TOPIC_LENGTH }) });
  const formSchema = z.object({
    number: z
      .string()
      .trim()
      .min(1, { message: t('validation.number-required') })
      .max(MAX_ORDER_NUMBER_LENGTH, { message: t('validation.number-too-long', { max: MAX_ORDER_NUMBER_LENGTH }) }),
    date: z.string().min(1, { message: t('validation.date-required') }),
    items: z.array(z.object({ studentId: z.number(), uk: topic, en: topic })),
  });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { number: '', date: formatDate(new Date()), items: [] },
  });
  const { fields } = useFieldArray({ control: form.control, name: 'items' });

  // A wording equal to the current topic is sent as null: the order then approves the topic as it is.
  const submitOrder = (values: FormValues) => {
    const current = new Map(works.map((work) => [work.studentId, work.topic]));
    return applyThesisOrder(campaignId, {
      number: values.number,
      date: values.date,
      items: values.items.map((item) => ({
        studentId: item.studentId,
        topicUk: item.uk === current.get(item.studentId)?.uk ? null : item.uk,
        topicEn: item.en === current.get(item.studentId)?.en ? null : item.en,
      })),
    });
  };

  return (
    <FormDialog
      open={works.length > 0}
      form={form}
      values={{
        number: '',
        date: formatDate(new Date()),
        items: works.map((work) => ({ studentId: work.studentId, uk: work.topic.uk ?? '', en: work.topic.en ?? '' })),
      }}
      title={t('title', { count: works.length })}
      description={t('description')}
      submit={t('submit')}
      done={t('done', { count: works.length })}
      onSubmit={submitOrder}
      onClose={onClose}
      onDone={onDone}
      className="max-h-[90vh] overflow-y-auto sm:max-w-3xl"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="number"
          render={({ field }) => (
            <FormItem className="gap-1">
              <FormLabel>{t('number')}</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="gap-1">
              <FormLabel>{t('date')}</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      {fields.map((item, index) => (
        <div key={item.id} className="flex flex-col gap-2 rounded-lg border border-neutral-200 p-3">
          <Paragraph className="my-0 text-sm font-semibold">
            {works[index]?.fullName}, {works[index]?.groupName}
          </Paragraph>
          {WORDINGS.map((wording) => (
            <FormField
              key={wording}
              control={form.control}
              name={`items.${index}.${wording}`}
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel>{t(wording)}</FormLabel>
                  <FormControl>
                    <Textarea rows={2} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
        </div>
      ))}
    </FormDialog>
  );
};
