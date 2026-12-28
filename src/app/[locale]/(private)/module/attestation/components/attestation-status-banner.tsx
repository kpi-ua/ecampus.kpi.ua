'use client';

import { useTranslations } from 'next-intl';

import { Info } from '@/app/images';
import { Paragraph } from '@/components/typography';
import { formatDate } from '@/lib/utils';

import { Sheet } from '../types';

interface Props {
  sheets: Sheet[];
}

export const AttestationStatusBanner = ({ sheets }: Props) => {
  const t = useTranslations('private.lecturer-attestation');
  if (!sheets.length) {
    return null;
  }

  const bannerText = sheets.every(({ period }) => period.hasEnded)
    ? t('periods-closed', { count: sheets.length })
    : sheets
        .map(({ period, canEdit }) => {
          const { number, isOpen, hasEnded, dateStart, dateEnd } = period;
          if (isOpen) {
            return t(canEdit ? 'period-open' : 'period-open-read-only', {
              number,
              start: formatDate(dateStart),
              end: formatDate(dateEnd),
            });
          }
          return hasEnded
            ? t('period-closed', { number })
            : t('period-upcoming', { number, start: formatDate(dateStart) });
        })
        .join(' ');

  return (
    <div role="status" className="flex items-center gap-2 rounded-md bg-blue-50 px-4 py-3 text-brand-600">
      <Info aria-hidden="true" className="size-5 shrink-0" />
      <Paragraph className="m-0 text-sm leading-5 text-inherit">{bannerText}</Paragraph>
    </div>
  );
};
