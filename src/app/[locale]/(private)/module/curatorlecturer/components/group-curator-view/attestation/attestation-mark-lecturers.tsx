import { useTranslations } from 'next-intl';

import { CuratorAttestationRow } from '@/app/[locale]/(private)/module/curatorlecturer/types';
import { getOtherMarkLecturers } from '@/app/[locale]/(private)/module/curatorlecturer/utils/get-other-mark-lecturers';
import { Show } from '@/components/utils/show';

interface Props {
  results: CuratorAttestationRow[];
}

export const AttestationMarkLecturers = ({ results }: Props) => {
  const t = useTranslations('private.curatorlecturer.group-curator.results');
  const lecturers = getOtherMarkLecturers(results);

  return (
    <Show when={lecturers.length > 0}>
      <span className="block text-xs text-neutral-600">
        {t('entered-by-other', { count: lecturers.length, lecturers: lecturers.join(', ') })}
      </span>
    </Show>
  );
};
