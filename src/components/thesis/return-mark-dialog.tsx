'use client';

import { useTranslations } from 'next-intl';

import { setThesisMark } from '@/actions/thesis.actions';
import { ThesisCampaignItem, ThesisWorkSummary } from '@/types/models/thesis';

import { CommentDialog } from './comment-dialog';
import { useGetItemName } from './hooks';

interface Props {
  campaignId: number;
  work: ThesisWorkSummary;
  item: ThesisCampaignItem;
  onClose: () => void;
}

/** Returns an item of the student's work for rework. */
export const ReturnMarkDialog = ({ campaignId, work, item, onClose }: Props) => {
  const t = useTranslations('private.thesislecturer.mark');
  const getItemName = useGetItemName();

  return (
    <CommentDialog
      title={t('return-title')}
      description={t('return-description', { item: getItemName(item), student: work.fullName })}
      label={t('comment')}
      submit={t('submit')}
      done={t('done')}
      onSubmit={(comment) => setThesisMark(campaignId, work.studentId, item.key, 'Returned', comment)}
      onClose={onClose}
    />
  );
};
