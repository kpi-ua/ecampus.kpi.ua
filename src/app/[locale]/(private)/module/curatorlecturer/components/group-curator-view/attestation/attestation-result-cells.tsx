import { useTranslations } from 'next-intl';

import { ATTESTATION_COLUMNS } from '@/app/[locale]/(private)/module/curatorlecturer/constants';
import { CuratorAttestationTotals } from '@/app/[locale]/(private)/module/curatorlecturer/types';
import { AttestationBadge } from '@/components/ui/attestation-badge';
import { Badge } from '@/components/ui/badge';
import { TableCell } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { EMPTY_VALUE } from '@/lib/constants/common';

interface Props {
  totals: CuratorAttestationTotals;
}

export const AttestationResultCells = ({ totals }: Props) => {
  const t = useTranslations('private.curatorlecturer.group-curator.results');

  return ATTESTATION_COLUMNS.map((status) => {
    const count = totals[status.key];
    const label = count > 1 ? count + ' ' + t(status.code) : t(status.code);
    return (
      <TableCell key={status.label}>
        <Show when={count > 0} fallback={EMPTY_VALUE}>
          {status.key === 'missing' ? (
            <Badge variant="yellow">{label}</Badge>
          ) : (
            <AttestationBadge result={status.key}>{label}</AttestationBadge>
          )}
        </Show>
      </TableCell>
    );
  });
};
