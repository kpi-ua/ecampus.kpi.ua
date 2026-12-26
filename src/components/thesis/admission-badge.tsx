'use client';

import { useTranslations } from 'next-intl';
import { select } from 'radash';

import { Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { ThesisAdmission, ThesisCampaignItem } from '@/types/models/thesis';

import { useGetItemName } from './hooks';

interface Props {
  admission: ThesisAdmission | null;
  /** The campaign's items: with them the badge also names the required ones not done yet. */
  items?: ThesisCampaignItem[];
}

/** «Допущено до захисту»; nothing when the department marked no item as required. */
export const AdmissionBadge = ({ admission, items = [] }: Props) => {
  const t = useTranslations('private.thesislecturer.defence');
  const getItemName = useGetItemName();

  if (!admission) {
    return null;
  }

  const missingNames = select(items, getItemName, (item) => admission.missing.includes(item.key));

  return (
    <>
      <Badge variant={admission.admitted ? 'success' : 'orange'}>
        {admission.admitted ? t('admitted') : t('not-admitted')}
      </Badge>
      {missingNames.length > 0 && (
        <Paragraph className="my-1 text-xs text-neutral-600">
          {t('missing', { items: missingNames.join(', ') })}
        </Paragraph>
      )}
    </>
  );
};
