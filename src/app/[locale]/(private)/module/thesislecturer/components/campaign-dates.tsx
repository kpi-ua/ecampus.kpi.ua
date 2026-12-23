'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { closeThesisChoice, setThesisDates } from '@/actions/thesis.actions';
import { useThesisAction, useThesisFormSubmit } from '@/components/thesis/hooks';
import { Description, Heading5, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Show } from '@/components/utils/show';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import { ThesisCampaign } from '@/types/models/thesis';

import { ConfirmDialog } from './confirm-dialog';

const FIELDS = ['choiceDateStart', 'choiceDateEnd', 'topicDateEnd'] as const;

const toInputDate = (date: string | null) => (date ? formatDate(date) : '');

const getChoiceState = ({ choiceDateStart, choiceDateEnd }: ThesisCampaign) => {
  if (!choiceDateStart || !choiceDateEnd) {
    return 'none';
  }
  if (dayjs().isBefore(choiceDateStart)) {
    return 'not-started';
  }
  return dayjs().isAfter(choiceDateEnd) ? 'ended' : 'open';
};

interface Props {
  campaign: ThesisCampaign;
  /** The coordinator of an active campaign. */
  canManage: boolean;
}

/**
 * The window in which students choose a supervisor and the deadline of their topics (FR-14), and «Закрити вибір
 * зараз» (FR-35). Without dates the students neither apply nor propose: the coordinator does it all.
 */
export const CampaignDates = ({ campaign, canManage }: Props) => {
  const t = useTranslations('private.thesislecturer.dates');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { runAction, pending: closing } = useThesisAction();
  const [confirming, setConfirming] = useState(false);

  const formSchema = z
    .object({ choiceDateStart: z.string(), choiceDateEnd: z.string(), topicDateEnd: z.string() })
    .superRefine(({ choiceDateStart, choiceDateEnd, topicDateEnd }, context) => {
      if (!choiceDateStart !== !choiceDateEnd) {
        const path = [choiceDateStart ? 'choiceDateEnd' : 'choiceDateStart'];
        context.addIssue({ code: 'custom', path, message: tErrors('CHOICE_DATES') });
        return;
      }
      if (!choiceDateEnd) {
        return;
      }
      if (dayjs(choiceDateEnd).isBefore(choiceDateStart, 'day')) {
        context.addIssue({ code: 'custom', path: ['choiceDateEnd'], message: tErrors('R1') });
      }
      if (topicDateEnd && dayjs(topicDateEnd).isBefore(choiceDateEnd, 'day')) {
        context.addIssue({ code: 'custom', path: ['topicDateEnd'], message: tErrors('R2') });
      }
    });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      choiceDateStart: toInputDate(campaign.choiceDateStart),
      choiceDateEnd: toInputDate(campaign.choiceDateEnd),
      topicDateEnd: toInputDate(campaign.topicDateEnd),
    },
  });
  const { isDirty, isSubmitted, isSubmitting, errors } = form.formState;

  const choiceState = getChoiceState(campaign);
  const choiceEnd = campaign.choiceDateEnd ? dayjs(campaign.choiceDateEnd) : null;
  const closedEarly = !!choiceEnd && !choiceEnd.isSame(choiceEnd.endOf('day'), 'second');

  const handleSubmit = useThesisFormSubmit(
    form,
    (values) =>
      setThesisDates(campaign.id, {
        choiceDateStart: values.choiceDateStart || null,
        choiceDateEnd: values.choiceDateEnd || null,
        topicDateEnd: values.topicDateEnd || null,
      }),
    t('saved'),
  );

  const handleCloseChoice = async () => {
    if (await runAction(() => closeThesisChoice(campaign.id), { success: t('choice-closed') })) {
      setConfirming(false);
    }
  };

  // The rules compare the dates with one another, so correcting one of them may clear the error of another.
  const revalidate = () => {
    if (isSubmitted) {
      void form.trigger();
    }
  };

  return (
    <div className="mb-8 flex flex-col gap-4">
      <div>
        <Heading5 className="mt-0 mb-1">{t('title')}</Heading5>
        <Description className="my-0">{t('hint')}</Description>
      </div>
      <Paragraph className="my-0 text-sm">
        {t(`choice.${choiceState}`, {
          start: formatDate(campaign.choiceDateStart),
          end: formatDate(campaign.choiceDateEnd),
        })}
        {choiceState === 'ended' && closedEarly && ` ${t('closed-early')}`}
      </Paragraph>
      {canManage ? (
        <Form {...form}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-start gap-4">
              {FIELDS.map((name) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem className="w-56 gap-1">
                      <FormLabel>{t(name)}</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          {...field}
                          onChange={(event) => {
                            field.onChange(event);
                            revalidate();
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </div>
            <Description className="my-0">{t('rules')}</Description>
            {errors.root && (
              <Paragraph className="my-0 text-sm text-status-danger-300">{errors.root.message}</Paragraph>
            )}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="small" loading={isSubmitting} disabled={!isDirty}>
                {t('save')}
              </Button>
              <Show when={choiceState === 'open'}>
                <Button type="button" variant="secondary" size="small" onClick={() => setConfirming(true)}>
                  {t('close-choice')}
                </Button>
              </Show>
            </div>
          </form>
        </Form>
      ) : (
        <dl className="flex flex-wrap gap-4">
          {FIELDS.map((name) => (
            <div key={name}>
              <dt className="text-sm text-neutral-600">{t(name)}</dt>
              <dd>{formatDate(campaign[name]) || EMPTY_VALUE}</dd>
            </div>
          ))}
        </dl>
      )}
      <ConfirmDialog
        open={confirming}
        title={t('close-title')}
        description={t('close-description')}
        confirm={t('close-choice')}
        loading={closing}
        onConfirm={handleCloseChoice}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
};
