'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { assignThesisSupervisor } from '@/actions/thesis.actions';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Show } from '@/components/utils/show';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { ThesisSupervisor, ThesisWorkSummary } from '@/types/models/thesis';

interface Props {
  campaignId: number;
  work: ThesisWorkSummary | null;
  supervisors: ThesisSupervisor[];
  onClose: () => void;
}

export const AssignDialog = ({ campaignId, work, supervisors, onClose }: Props) => {
  const t = useTranslations('private.thesislecturer.assign');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const changes = work?.assignmentState === 'Assigned';

  const formSchema = z
    .object({ supervisorId: z.string().min(1, { message: t('validation.supervisor-required') }), comment: z.string() })
    .refine((values) => !changes || values.comment.trim().length > 0, {
      path: ['comment'],
      message: t('validation.comment-required'),
    });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { supervisorId: '', comment: '' },
  });

  useEffect(() => {
    form.reset({ supervisorId: '', comment: '' });
  }, [work, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    if (!work) {
      return;
    }
    try {
      const result = await assignThesisSupervisor(
        campaignId,
        work.studentId,
        Number(values.supervisorId),
        values.comment.trim() || null,
      );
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

  const candidates = supervisors.filter((supervisor) => supervisor.userAccountId !== work?.supervisorId);

  return (
    <Dialog open={!!work} onOpenChange={(open) => !open && !form.formState.isSubmitting && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{changes ? t('title-change') : t('title')}</DialogTitle>
          <DialogDescription>
            {work && t('description', { student: work.fullName, group: work.groupName })}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="supervisorId"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel>{t('supervisor')}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger variant="small" className="w-full">
                        <SelectValue placeholder={t('supervisor-placeholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {candidates.map((supervisor) => (
                        <SelectItem
                          key={supervisor.userAccountId}
                          value={String(supervisor.userAccountId)}
                          disabled={supervisor.free === 0}
                        >
                          {t('option', { name: supervisor.fullName, free: supervisor.free, quota: supervisor.quota })}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Show when={candidates.length === 0}>
              <Paragraph className="my-0 text-sm text-neutral-600">{t('no-supervisors')}</Paragraph>
            </Show>
            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem className="gap-1">
                  <FormLabel>{changes ? t('comment-required') : t('comment')}</FormLabel>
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
