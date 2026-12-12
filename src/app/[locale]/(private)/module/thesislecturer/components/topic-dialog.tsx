'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { proposeThesisTopic, setThesisTopic } from '@/actions/thesis.actions';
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
import { Textarea } from '@/components/ui/textarea';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { ThesisWorkSummary } from '@/types/models/thesis';

import { MAX_TOPIC_LENGTH } from '../constants';

interface Props {
  campaignId: number;
  work: ThesisWorkSummary | null;
  /** The student proposes their own topic to the supervisor instead of the coordinator entering it. */
  propose?: boolean;
  onClose: () => void;
}

export const TopicDialog = ({ campaignId, work, propose = false, onClose }: Props) => {
  const t = useTranslations('private.thesislecturer.topic');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();

  const topic = z
    .string()
    .trim()
    .min(1, { message: t('validation.required') })
    .max(MAX_TOPIC_LENGTH, { message: t('validation.too-long', { max: MAX_TOPIC_LENGTH }) });
  const formSchema = z.object({ uk: topic, en: topic });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { uk: '', en: '' } });

  useEffect(() => {
    form.reset({ uk: work?.topic.uk ?? '', en: work?.topic.en ?? '' });
  }, [work, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    if (!work) {
      return;
    }
    try {
      const result = propose
        ? await proposeThesisTopic(values.uk, values.en)
        : await setThesisTopic(campaignId, work.studentId, values.uk, values.en);
      if (result.ok) {
        toast({ title: propose ? t('proposed') : t('done') });
        onClose();
      } else {
        form.setError('root', { message: tErrors(result.code, { count: result.count ?? 0 }) });
      }
    } catch {
      errorToast();
    }
  });

  return (
    <Dialog open={!!work} onOpenChange={(open) => !open && !form.formState.isSubmitting && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{propose ? t('propose-title') : t('title')}</DialogTitle>
          <DialogDescription>
            {propose
              ? t('propose-description')
              : work && t('description', { student: work.fullName, group: work.groupName })}
          </DialogDescription>
        </DialogHeader>
        {work?.topic.state === 'Returned' && work.topic.comment && (
          <Paragraph className="my-0 text-sm text-neutral-600">
            {t('returned', { comment: work.topic.comment })}
          </Paragraph>
        )}
        <Form {...form}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="uk"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel>{t('uk')}</FormLabel>
                  <FormControl>
                    <Textarea rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="en"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel>{t('en')}</FormLabel>
                  <FormControl>
                    <Textarea rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
                {propose ? t('propose-submit') : t('submit')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
