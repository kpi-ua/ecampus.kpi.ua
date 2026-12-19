'use client';

import { useTranslations } from 'next-intl';
import { ReactNode, useEffect, useRef } from 'react';
import { FieldValues, UseFormReturn } from 'react-hook-form';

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
import { Form } from '@/components/ui/form';
import { ThesisActionResult } from '@/types/models/thesis';

import { useThesisFormSubmit } from '../hooks';

interface Props<T extends FieldValues> {
  open: boolean;
  form: UseFormReturn<T>;
  /** The values the form gets each time the dialog opens. */
  values: T;
  title: ReactNode;
  description: ReactNode;
  submit: string;
  /** The toast of a success. */
  done: string;
  onSubmit: (values: T) => Promise<ThesisActionResult>;
  onClose: () => void;
  /** Called instead of `onClose` after a success. */
  onDone?: () => void;
  submitDisabled?: boolean;
  className?: string;
  children: ReactNode;
}

/** A dialog with a form that sends one action; a broken rule is shown above the buttons. */
export const FormDialog = <T extends FieldValues>({
  open,
  form,
  values,
  title,
  description,
  submit,
  done,
  onSubmit,
  onClose,
  onDone,
  submitDisabled,
  className,
  children,
}: Props<T>) => {
  const t = useTranslations('private.thesislecturer.dialog');
  const handleSubmit = useThesisFormSubmit(form, onSubmit, done, onDone ?? onClose);
  const submitting = form.formState.isSubmitting;

  // The latest values, so that opening the dialog resets the form without resetting it on every render.
  const latestValues = useRef(values);
  useEffect(() => {
    latestValues.current = values;
  });
  useEffect(() => {
    if (open) {
      form.reset(latestValues.current);
    }
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={(value) => !value && !submitting && onClose()}>
      <DialogContent className={className}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {children}
            {form.formState.errors.root && (
              <Paragraph className="my-0 text-sm text-status-danger-300">
                {form.formState.errors.root.message}
              </Paragraph>
            )}
            <DialogFooter className="gap-2">
              <Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>
                {t('cancel')}
              </Button>
              <Button type="submit" loading={submitting} disabled={submitDisabled}>
                {submit}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
