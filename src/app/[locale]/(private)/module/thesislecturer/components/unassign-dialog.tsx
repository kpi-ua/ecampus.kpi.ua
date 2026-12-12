'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { unassignThesisSupervisor } from '@/actions/thesis.actions';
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

interface Props {
  campaignId: number;
  work: ThesisWorkSummary | null;
  onClose: () => void;
}

export const UnassignDialog = ({ campaignId, work, onClose }: Props) => {
  const t = useTranslations('private.thesislecturer.unassign');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();

  const formSchema = z.object({
    comment: z
      .string()
      .trim()
      .min(1, { message: t('validation.comment-required') }),
  });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { comment: '' } });

  useEffect(() => {
    form.reset({ comment: '' });
  }, [work, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    if (!work) {
      return;
    }
    try {
      const result = await unassignThesisSupervisor(campaignId, work.studentId, values.comment);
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
    <Dialog open={!!work} onOpenChange={(open) => !open && !form.formState.isSubmitting && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>
            {work && t('description', { student: work.fullName, supervisor: work.supervisorName ?? '' })}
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
