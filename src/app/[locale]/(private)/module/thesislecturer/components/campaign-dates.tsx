'use client';

import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { closeThesisChoice, setThesisDates } from '@/actions/thesis.actions';
import { Description, Heading5, Paragraph } from '@/components/typography';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Show } from '@/components/utils/show';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { ThesisCampaign, ThesisCampaignDates } from '@/types/models/thesis';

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
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [dates, setDates] = useState<ThesisCampaignDates>(() => datesOf(campaign));
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [closing, setClosing] = useState(false);

  const stored = datesOf(campaign);
  const changed = FIELDS.some((field) => dates[field] !== stored[field]);
  const now = dayjs();
  const start = campaign.choiceDateStart ? dayjs(campaign.choiceDateStart) : null;
  const end = campaign.choiceDateEnd ? dayjs(campaign.choiceDateEnd) : null;
  const choice = !start || !end ? 'none' : now.isBefore(start) ? 'not-started' : now.isAfter(end) ? 'ended' : 'open';
  const closedEarly = !!end && !end.isSame(end.endOf('day'), 'second');

  const save = async () => {
    setSaving(true);
    try {
      const result = await setThesisDates(campaign.id, dates);
      if (result.ok) {
        toast({ title: t('saved') });
      } else {
        toast({ title: tErrors(result.code, { count: result.count ?? 0 }), variant: 'destructive' });
      }
    } catch {
      errorToast();
    } finally {
      setSaving(false);
    }
  };

  const closeChoice = async () => {
    setClosing(true);
    try {
      const result = await closeThesisChoice(campaign.id);
      if (result.ok) {
        toast({ title: t('choice-closed') });
        setConfirming(false);
      } else {
        toast({ title: tErrors(result.code, { count: result.count ?? 0 }), variant: 'destructive' });
      }
    } catch {
      errorToast();
    } finally {
      setClosing(false);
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
              <Paragraph className="my-0">{formatDate(dates[field]) || '—'}</Paragraph>
            )}
          </div>
        ))}
      </div>
      <Show when={canManage}>
        <Description className="my-0">{t('rules')}</Description>
        <div className="flex flex-wrap gap-2">
          <Button size="small" loading={saving} disabled={!changed} onClick={save}>
            {t('save')}
          </Button>
          <Show when={choice === 'open'}>
            <Button variant="secondary" size="small" onClick={() => setConfirming(true)}>
              {t('close-choice')}
            </Button>
          </Show>
        </div>
      </Show>
      <AlertDialog open={confirming} onOpenChange={(open) => !closing && setConfirming(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('close-title')}</AlertDialogTitle>
            <AlertDialogDescription>{t('close-description')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="justify-end gap-2 sm:space-x-0">
            <Button variant="secondary" onClick={() => setConfirming(false)} disabled={closing}>
              {t('cancel')}
            </Button>
            <Button loading={closing} onClick={closeChoice}>
              {t('close-choice')}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
