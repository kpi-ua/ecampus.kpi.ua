'use client';

import { useTranslations } from 'next-intl';
import { memo, useCallback, useMemo, useTransition } from 'react';

import { saveLecturerAttestationResult } from '@/actions/lecturer-attestation.actions';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { AttestationResult } from '@/types/enums/attestation-result';

import { Item, Period, Sheet } from '../types';
import { AttestationMarkCell } from './attestation-mark-cell';

interface Props {
  loadId: number;
  sheets: Sheet[];
  students: Item[];
}

interface MarkChange {
  period: Period;
  student: Item;
  mark: AttestationResult;
}

interface ResultColumn {
  period: Period;
  canEdit: boolean;
  results: Map<number, AttestationResult | null>;
}

interface RowProps {
  student: Item;
  position: number;
  columns: ResultColumn[];
  pending: boolean;
  onMarkChange: (change: MarkChange) => void;
}

const StudentResultRow = memo(function StudentResultRow({
  student,
  position,
  columns,
  pending,
  onMarkChange,
}: RowProps) {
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

export const StudentResultsTable = ({ loadId, sheets, students }: Props) => {
  const t = useTranslations('private.lecturer-attestation');
  const status = useTranslations('global.attestation-statuses');
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const columns = useMemo(
    () =>
      sheets.map(({ period, canEdit, students }) => ({
        period,
        canEdit,
        results: new Map(students.map(({ student, result }) => [student.id, result])),
      })),
    [sheets],
  );

  const handleMarkChange = useCallback(
    ({ period, student, mark }: MarkChange) => {
      const description = t('save-details', { student: student.name, number: period.number, mark: status(mark) });
      startTransition(async () => {
        try {
          await saveLecturerAttestationResult({ loadId, periodId: period.id, studentId: student.id, result: mark });
          toast({ title: t('save-success'), description });
        } catch {
          toast({ title: t('save-error'), description: `${description} ${t('save-retry')}`, variant: 'destructive' });
        }
      });
    },
    [loadId, status, t, toast],
  );

  if (!students.length) {
    return <Paragraph className="my-0 py-8 text-center text-sm text-muted-foreground">{t('no-students')}</Paragraph>;
  }

  return (
    <Table className="min-w-[38rem] [&_td]:px-4 [&_td]:py-2.5 [&_th]:h-10 [&_th]:text-xs">
      <TableHeader>
        <TableRow>
          <TableHead className="w-20">#</TableHead>
          <TableHead>{t('student')}</TableHead>
          {columns.map(({ period }) => (
            <TableHead key={period.id} className="w-[22%] min-w-36">
              {t('attestation-number', { number: period.number })}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {students.map((student, index) => (
          <StudentResultRow
            key={student.id}
            student={student}
            position={index + 1}
            columns={columns}
            pending={pending}
            onMarkChange={handleMarkChange}
          />
        ))}
      </TableBody>
    </Table>
  );
};
