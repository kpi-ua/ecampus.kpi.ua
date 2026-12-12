'use client';

import { useLocale, useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { ThesisAdmission, ThesisCampaignItem } from '@/types/models/thesis';

interface Props {
  admission: ThesisAdmission | null;
  /** Needed only with `withMissing`. */
  items?: ThesisCampaignItem[];
  /** Names the required items not done yet. */
  withMissing?: boolean;
}

/** «Допущено до захисту»; nothing when the department marked no item as required. */
export const AdmissionBadge = ({ admission, items = [], withMissing = false }: Props) => {
  const t = useTranslations('private.thesislecturer.defence');
  const locale = useLocale();

  if (!admission) {
    return null;
  }

  const missing = admission.missing
    .map((key) => items.find((item) => item.key === key))
    .filter((item) => !!item)
    .map((item) => (locale === 'en' ? item.nameEn : item.name));

  return (
    <>
      <Badge variant={admission.admitted ? 'success' : 'orange'}>
        {admission.admitted ? t('admitted') : t('not-admitted')}
      </Badge>
      {withMissing && missing.length > 0 && (
        <Paragraph className="my-1 text-xs text-neutral-600">{t('missing', { items: missing.join(', ') })}</Paragraph>
      )}
    </>
  );
};
