'use client';

import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { closeThesisChoice, setThesisDates } from '@/actions/thesis.actions';
import { Description, Heading5, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Show } from '@/components/utils/show';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import { ThesisCampaign, ThesisCampaignDates } from '@/types/models/thesis';

import { useThesisAction } from '../hooks';
import { ConfirmDialog } from './confirm-dialog';

const FIELDS = ['choiceDateStart', 'choiceDateEnd', 'topicDateEnd'] as const;

const datesOf = (campaign: ThesisCampaign): ThesisCampaignDates => ({
  choiceDateStart: campaign.choiceDateStart ? formatDate(campaign.choiceDateStart) : null,
  choiceDateEnd: campaign.choiceDateEnd ? formatDate(campaign.choiceDateEnd) : null,
  topicDateEnd: campaign.topicDateEnd ? formatDate(campaign.topicDateEnd) : null,
});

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
  const { run, pendingKey } = useThesisAction();
  const [dates, setDates] = useState<ThesisCampaignDates>(() => datesOf(campaign));
  const [confirming, setConfirming] = useState(false);

  const stored = datesOf(campaign);
  const changed = FIELDS.some((field) => dates[field] !== stored[field]);
  const now = dayjs();
  const start = campaign.choiceDateStart ? dayjs(campaign.choiceDateStart) : null;
  const end = campaign.choiceDateEnd ? dayjs(campaign.choiceDateEnd) : null;
  const choice = !start || !end ? 'none' : now.isBefore(start) ? 'not-started' : now.isAfter(end) ? 'ended' : 'open';
  const closedEarly = !!end && !end.isSame(end.endOf('day'), 'second');

  const save = () => run(() => setThesisDates(campaign.id, dates), { key: 'save', success: t('saved') });

  const closeChoice = async () => {
    if (await run(() => closeThesisChoice(campaign.id), { key: 'close', success: t('choice-closed') })) {
      setConfirming(false);
    }
  };

  return (
    <div className="mb-8 flex flex-col gap-4">
      <div>
        <Heading5 className="mt-0 mb-1">{t('title')}</Heading5>
        <Description className="my-0">{t('hint')}</Description>
      </div>
      <Paragraph className="my-0 text-sm">
        {t(`choice.${choice}`, {
          start: formatDate(campaign.choiceDateStart),
          end: formatDate(campaign.choiceDateEnd),
        })}
        {choice === 'ended' && closedEarly && ` ${t('closed-early')}`}
      </Paragraph>
      <div className="flex flex-wrap items-end gap-4">
        {FIELDS.map((field) => (
          <div key={field} className="flex flex-col gap-1">
            <Label htmlFor={`thesis-${field}`}>{t(field)}</Label>
            {canManage ? (
              <Input
                id={`thesis-${field}`}
                type="date"
                className="w-44"
                value={dates[field] ?? ''}
                onChange={(e) => setDates((current) => ({ ...current, [field]: e.target.value || null }))}
              />
            ) : (
              <Paragraph className="my-0">{formatDate(dates[field]) || EMPTY_VALUE}</Paragraph>
            )}
          </div>
        ))}
      </div>
      <Show when={canManage}>
        <Description className="my-0">{t('rules')}</Description>
        <div className="flex flex-wrap gap-2">
          <Button size="small" loading={pendingKey === 'save'} disabled={!changed} onClick={save}>
            {t('save')}
          </Button>
          <Show when={choice === 'open'}>
            <Button variant="secondary" size="small" onClick={() => setConfirming(true)}>
              {t('close-choice')}
            </Button>
          </Show>
        </div>
      </Show>
      <ConfirmDialog
        open={confirming}
        title={t('close-title')}
        description={t('close-description')}
        confirm={t('close-choice')}
        loading={pendingKey === 'close'}
        onConfirm={closeChoice}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
};
