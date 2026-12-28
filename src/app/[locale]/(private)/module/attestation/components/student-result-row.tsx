'use client';

import { useTranslations } from 'next-intl';
import { memo } from 'react';

import { TableCell, TableRow } from '@/components/ui/table';

import { Item, MarkChange, ResultColumn } from '../types';
import { AttestationMarkCell } from './attestation-mark-cell';

interface Props {
  student: Item;
  position: number;
  columns: ResultColumn[];
  pending: boolean;
  onMarkChange: (change: MarkChange) => void;
}

export const StudentResultRow = memo(function StudentResultRow({
  student,
  position,
  columns,
  pending,
  onMarkChange,
}: Props) {
  const t = useTranslations('private.lecturer-attestation');

  return (
    <TableRow>
      <TableCell>{position}</TableCell>
      <TableCell>{student.name}</TableCell>
      {columns.map(({ period, canEdit, results }) => (
        <AttestationMarkCell
          key={period.id}
          result={results.get(student.id) ?? null}
          label={t('result', { student: student.name, number: period.number })}
          pending={pending}
          onChange={canEdit && results.has(student.id) ? (mark) => onMarkChange({ period, student, mark }) : undefined}
        />
      ))}
    </TableRow>
  );
});
