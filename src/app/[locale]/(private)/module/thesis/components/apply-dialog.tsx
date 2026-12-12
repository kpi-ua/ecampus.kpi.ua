'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { applyToThesisSupervisor } from '@/actions/thesis.actions';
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
import { ThesisChoiceSupervisor } from '@/types/models/thesis';

const MAX_MESSAGE_LENGTH = 2000;

interface Props {
  supervisor: ThesisChoiceSupervisor | null;
  onClose: () => void;
}

/** The student's application to a supervisor, with an optional message (FR-16). */
export const ApplyDialog = ({ supervisor, onClose }: Props) => {
  const t = useTranslations('private.thesis.apply');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();

  const formSchema = z.object({
    message: z
      .string()
      .trim()
      .max(MAX_MESSAGE_LENGTH, { message: t('too-long', { max: MAX_MESSAGE_LENGTH }) }),
  });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { message: '' } });

  useEffect(() => {
    form.reset({ message: '' });
  }, [supervisor, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    if (!supervisor) {
      return;
    }
    try {
      const result = await applyToThesisSupervisor(supervisor.userAccountId, values.message || null);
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
    <Dialog open={!!supervisor} onOpenChange={(open) => !open && !form.formState.isSubmitting && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{supervisor && t('description', { name: supervisor.fullName })}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel>{t('message')}</FormLabel>
                  <FormControl>
                    <Textarea rows={4} placeholder={t('placeholder')} {...field} />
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
