'use client';

import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { formatDate } from '@/lib/utils';
import { ThesisDefence } from '@/types/models/thesis';

interface Props {
  defence: ThesisDefence | null;
  className?: string;
}

/** The board, the day and the place in its queue, or «не розподілено». */
export const DefenceSummary = ({ defence, className }: Props) => {
  const t = useTranslations('private.thesislecturer.defence');

  return (
    <Paragraph className={className ?? 'my-0 text-sm'}>
      {defence
        ? t('placed-at', { board: defence.boardNumber, date: formatDate(defence.date), position: defence.position })
        : t('not-placed')}
    </Paragraph>
  );
};
