'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { setThesisMark } from '@/actions/thesis.actions';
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

import { MAX_MARK_COMMENT_LENGTH } from '../constants';

export interface ReturnTarget {
  studentId: number;
  studentName: string;
  itemKey: string;
  itemName: string;
}

interface Props {
  campaignId: number;
  target: ReturnTarget | null;
  onClose: () => void;
}

/** Returns an item for rework, which always needs a comment. */
export const MarkDialog = ({ campaignId, target, onClose }: Props) => {
  const t = useTranslations('private.thesislecturer.mark');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();

  const formSchema = z.object({
    comment: z
      .string()
      .trim()
      .min(1, { message: t('validation.comment-required') })
      .max(MAX_MARK_COMMENT_LENGTH, { message: t('validation.too-long', { max: MAX_MARK_COMMENT_LENGTH }) }),
  });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { comment: '' } });

  useEffect(() => {
    form.reset({ comment: '' });
  }, [target, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    if (!target) {
      return;
    }
    try {
      const result = await setThesisMark(campaignId, target.studentId, target.itemKey, 'Returned', values.comment);
      if (result.ok) {
        toast({ title: t('done') });
        onClose();
      } else {
        form.setError('root', { message: tErrors(result.code, { count: result.count ?? 0 }) });
      }
    } catch {
      errorToast();
    }
  });

  return (
    <Dialog open={!!target} onOpenChange={(open) => !open && !form.formState.isSubmitting && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('return-title')}</DialogTitle>
          <DialogDescription>
            {target && t('return-description', { item: target.itemName, student: target.studentName })}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel>{t('comment')}</FormLabel>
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
                {t('submit')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
