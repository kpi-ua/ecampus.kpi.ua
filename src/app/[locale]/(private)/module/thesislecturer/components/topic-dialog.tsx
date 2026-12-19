'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { proposeThesisTopic, setThesisTopic } from '@/actions/thesis.actions';
import { Paragraph } from '@/components/typography';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { ThesisWorkSummary } from '@/types/models/thesis';

import { MAX_TOPIC_LENGTH } from '../constants';
import { FormDialog } from './form-dialog';

const FIELDS = ['uk', 'en'] as const;

interface Props {
  campaignId: number;
  work: ThesisWorkSummary | null;
  /** The student proposes their own topic to the supervisor instead of the coordinator entering it. */
  propose?: boolean;
  onClose: () => void;
}

export const TopicDialog = ({ campaignId, work, propose = false, onClose }: Props) => {
  const t = useTranslations('private.thesislecturer.topic');

  const topic = z
    .string()
    .trim()
    .min(1, { message: t('validation.required') })
    .max(MAX_TOPIC_LENGTH, { message: t('validation.too-long', { max: MAX_TOPIC_LENGTH }) });
  const formSchema = z.object({ uk: topic, en: topic });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { uk: '', en: '' } });

  return (
    <FormDialog
      open={!!work}
      form={form}
      values={{ uk: work?.topic.uk ?? '', en: work?.topic.en ?? '' }}
      title={propose ? t('propose-title') : t('title')}
      description={
        propose ? t('propose-description') : work && t('description', { student: work.fullName, group: work.groupName })
      }
      submit={propose ? t('propose-submit') : t('submit')}
      done={propose ? t('proposed') : t('done')}
      onSubmit={(values) =>
        propose
          ? proposeThesisTopic(values.uk, values.en)
          : setThesisTopic(campaignId, work!.studentId, values.uk, values.en)
      }
      onClose={onClose}
      className="sm:max-w-2xl"
    >
      {work?.topic.state === 'Returned' && work.topic.comment && (
        <Paragraph className="my-0 text-sm text-neutral-600">
          {t('returned', { comment: work.topic.comment })}
        </Paragraph>
      )}
      {FIELDS.map((name) => (
        <FormField
          key={name}
          control={form.control}
          name={name}
          render={({ field }) => (
            <FormItem className="gap-1">
              <FormLabel>{t(name)}</FormLabel>
              <FormControl>
                <Textarea rows={3} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ))}
    </FormDialog>
  );
};
