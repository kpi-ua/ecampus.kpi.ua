'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';

import { applyThesisOrder } from '@/actions/thesis.actions';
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { ThesisWorkSummary } from '@/types/models/thesis';

import { MAX_ORDER_NUMBER_LENGTH, MAX_TOPIC_LENGTH } from '../constants';

interface Props {
  campaignId: number;
  /** The students of the order; the dialog is open while there are any. */
  works: ThesisWorkSummary[];
  onClose: () => void;
  onDone: () => void;
}

export const OrderDialog = ({ campaignId, works, onClose, onDone }: Props) => {
  const t = useTranslations('private.thesislecturer.order');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();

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

  useEffect(() => {
    form.reset({
      number: '',
      date: formatDate(new Date()),
      items: works.map((work) => ({ studentId: work.studentId, uk: work.topic.uk ?? '', en: work.topic.en ?? '' })),
    });
  }, [works, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    const current = new Map(works.map((work) => [work.studentId, work.topic]));
    try {
      const result = await applyThesisOrder(campaignId, {
        number: values.number,
        date: values.date,
        items: values.items.map((item) => ({
          studentId: item.studentId,
          topicUk: item.uk === current.get(item.studentId)?.uk ? null : item.uk,
          topicEn: item.en === current.get(item.studentId)?.en ? null : item.en,
        })),
      });
      if (result.ok) {
        toast({ title: t('done', { count: values.items.length }) });
        onDone();
      } else {
        form.setError('root', { message: tErrors(result.code, { count: result.count ?? 0 }) });
      }
    } catch {
      errorToast();
    }
  });

  return (
    <Dialog open={works.length > 0} onOpenChange={(open) => !open && !form.formState.isSubmitting && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t('title', { count: works.length })}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
                <FormField
                  control={form.control}
                  name={`items.${index}.uk`}
                  render={({ field }) => (
                    <FormItem className="gap-1">
                      <FormLabel>{t('uk')}</FormLabel>
                      <FormControl>
                        <Textarea rows={2} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`items.${index}.en`}
                  render={({ field }) => (
                    <FormItem className="gap-1">
                      <FormLabel>{t('en')}</FormLabel>
                      <FormControl>
                        <Textarea rows={2} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            ))}
            {form.formState.errors.root && (
              <Paragraph className="my-0 text-sm text-status-danger-300">
                {form.formState.errors.root.message}
              </Paragraph>
            )}
            <DialogFooter className="gap-2">
              <Button type="button" variant="secondary" onClick={onClose} disabled={form.formState.isSubmitting}>
                {t('cancel')}
              </Button>
              <Button type="submit" loading={form.formState.isSubmitting}>
                {t('submit')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
