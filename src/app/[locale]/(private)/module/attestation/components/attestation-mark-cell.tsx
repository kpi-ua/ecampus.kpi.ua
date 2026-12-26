'use client';

import { useTranslations } from 'next-intl';

import { AttestationBadge } from '@/components/ui/attestation-badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TableCell } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { AttestationResult } from '@/types/enums/attestation-result';

const markOptions = Object.values(AttestationResult);

interface Props {
  result: AttestationResult | null;
  label: string;
  pending: boolean;
  onChange?: (mark: AttestationResult) => void;
}

export const AttestationMarkCell = ({ result, label, pending, onChange }: Props) => {
  const t = useTranslations('global.attestation-statuses');

  const handleChange = (value: string) => {
    const selected = markOptions.find((option) => option === value);
    if (!pending && selected && selected !== result) {
      onChange?.(selected);
    }
  };

  const readOnlyMark = result ? (
    <AttestationBadge result={result} className="min-h-9 min-w-28 justify-center border px-3">
      {t(result)}
    </AttestationBadge>
  ) : (
    EMPTY_VALUE
  );

  return (
    <TableCell>
      <Show when={!!onChange} fallback={readOnlyMark}>
        <Select value={result ?? ''} disabled={pending} onValueChange={handleChange}>
          <SelectTrigger className="h-9 w-full" aria-label={label}>
            <SelectValue placeholder={EMPTY_VALUE} />
          </SelectTrigger>
          <SelectContent>
            {markOptions.map((option) => (
              <SelectItem key={option} value={option}>
                {t(option)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Show>
    </TableCell>
  );
};
