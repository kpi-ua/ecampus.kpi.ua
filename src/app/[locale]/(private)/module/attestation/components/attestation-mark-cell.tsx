'use client';

import { useTranslations } from 'next-intl';

import { AttestationBadge } from '@/components/ui/attestation-badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TableCell } from '@/components/ui/table';
import { AttestationResult } from '@/types/enums/attestation-result';

const marks = {
  a: AttestationResult.Attested,
  na: AttestationResult.NotAttested,
  nv: AttestationResult.NotStudying,
} as const;

export type Mark = keyof typeof marks;
const markOptions = Object.keys(marks) as Mark[];

interface Props {
  result: string | null;
  label: string;
  pending: boolean;
  onChange?: (mark: Mark) => void;
}

export const AttestationMarkCell = ({ result, label, pending, onChange }: Props) => {
  const t = useTranslations('private.lecturer-attestation');
  const mark = markOptions.find((option) => option === result);

  const handleChange = (value: string) => {
    const selected = markOptions.find((option) => option === value);
    if (!pending && selected && selected !== mark) {
      onChange?.(selected);
    }
  };

  return (
    <TableCell>
      {onChange ? (
        <Select value={mark ?? ''} disabled={pending} onValueChange={handleChange}>
          <SelectTrigger className="h-9 w-full" aria-label={label}>
            <SelectValue placeholder="—" />
          </SelectTrigger>
          <SelectContent>
            {markOptions.map((option) => (
              <SelectItem key={option} value={option}>
                {t(option)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : mark ? (
        <AttestationBadge result={marks[mark]} className="min-h-9 min-w-28 justify-center border px-3">
          {t(mark)}
        </AttestationBadge>
      ) : (
        '—'
      )}
    </TableCell>
  );
};
