'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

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
import { ThesisActionResult } from '@/types/models/thesis';

import { MAX_MARK_COMMENT_LENGTH } from '../constants';

interface Props {
  open: boolean;
  title: string;
  description: string;
  submit: string;
  done: string;
  onSubmit: (comment: string) => Promise<ThesisActionResult>;
  onClose: () => void;
}

/** A refusal that needs a comment: declining an application, returning a topic. */
export const CommentDialog = ({ open, title, description, submit, done, onSubmit, onClose }: Props) => {
  const t = useTranslations('private.thesislecturer.comment-dialog');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();

  const formSchema = z.object({
    comment: z
      .string()
      .trim()
      .min(1, { message: t('validation.required') })
      .max(MAX_MARK_COMMENT_LENGTH, { message: t('validation.too-long', { max: MAX_MARK_COMMENT_LENGTH }) }),
  });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { comment: '' } });

  useEffect(() => {
    form.reset({ comment: '' });
  }, [open, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      const result = await onSubmit(values.comment);
      if (result.ok) {
        toast({ title: done });
        onClose();
      } else {
        form.setError('root', { message: tErrors(result.code, { count: result.count ?? 0 }) });
      }
    } catch {
      errorToast();
    }
  });

  return (
    <Dialog open={open} onOpenChange={(value) => !value && !form.formState.isSubmitting && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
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
                {submit}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
