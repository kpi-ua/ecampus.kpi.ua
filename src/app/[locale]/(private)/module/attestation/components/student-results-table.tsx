'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useMemo, useTransition } from 'react';

import { saveLecturerAttestationResult } from '@/actions/lecturer-attestation.actions';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';

import { Item, MarkChange, Sheet } from '../types';
import { StudentResultRow } from './student-result-row';

interface Props {
  loadId: number;
  sheets: Sheet[];
  students: Item[];
}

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
