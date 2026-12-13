'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { ThesisActionResult } from '@/types/models/thesis';

import { MAX_MARK_COMMENT_LENGTH } from '../constants';
import { FormDialog } from './form-dialog';

interface Props {
  open: boolean;
  title: string;
  description: string;
  submit: string;
  done: string;
  /** Gets the comment trimmed; an empty one only when it is not `required`. */
  onSubmit: (comment: string) => Promise<ThesisActionResult>;
  onClose: () => void;
  required?: boolean;
  label?: string;
  placeholder?: string;
  rows?: number;
}

/** An action with a comment: declining an application, returning a topic or an item, applying to a supervisor. */
export const CommentDialog = ({
  open,
  title,
  description,
  submit,
  done,
  onSubmit,
  onClose,
  required = true,
  label,
  placeholder,
  rows = 3,
}: Props) => {
  const t = useTranslations('private.thesislecturer.comment-dialog');

  const comment = z
    .string()
    .trim()
    .max(MAX_MARK_COMMENT_LENGTH, { message: t('validation.too-long', { max: MAX_MARK_COMMENT_LENGTH }) });
  const formSchema = z.object({ comment: required ? comment.min(1, { message: t('validation.required') }) : comment });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { comment: '' } });

  return (
    <FormDialog
      open={open}
      form={form}
      values={{ comment: '' }}
      title={title}
      description={description}
      submit={submit}
      done={done}
      onSubmit={(values) => onSubmit(values.comment)}
      onClose={onClose}
    >
      <FormField
        control={form.control}
        name="comment"
        render={({ field }) => (
          <FormItem className="gap-1">
            <FormLabel>{label ?? t('comment')}</FormLabel>
            <FormControl>
              <Textarea rows={rows} placeholder={placeholder} {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </FormDialog>
  );
};
