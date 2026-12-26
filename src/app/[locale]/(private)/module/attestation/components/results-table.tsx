'use client';

import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';

import { saveLecturerAttestationResult } from '@/actions/lecturer-attestation.actions';
import { Info } from '@/app/images';
import { Paragraph } from '@/components/typography';
import { AttestationBadge } from '@/components/ui/attestation-badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { AttestationResult } from '@/types/enums/attestation-result';

import { Item, Load, Period, Sheet } from '../types';

const marks = {
  a: AttestationResult.Attested,
  na: AttestationResult.NotAttested,
  nv: AttestationResult.NotStudying,
} as const;

const markOptions = Object.keys(marks) as (keyof typeof marks)[];

interface Props {
  load: Load;
  sheets: Sheet[];
  students: Item[];
}

export const ResultsTable = ({ load, sheets, students }: Props) => {
  const t = useTranslations('private.lecturer-attestation');
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [pending, startTransition] = useTransition();
  const rowsBySheet = sheets.map((sheet) => new Map(sheet.students.map(({ student, result }) => [student.id, result])));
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
  const visibleStudents = students.filter(
    ({ id, name }) =>
      name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()) &&
      (filter === 'all' || rowsBySheet.some((rows) => rows.get(id) === filter)),
  );

  const handleChange = (period: Period, student: Item, value: string, current: string | null) => {
    const mark = markOptions.find((option) => option === value);
    if (pending || !mark || mark === current) {
      return;
    }
    const description = t('save-details', { student: student.name, number: period.number, mark: t(mark) });
    startTransition(async () => {
      try {
        await saveLecturerAttestationResult(load.id, period.id, student.id, mark);
        toast({ title: t('save-success'), description });
      } catch {
        toast({ title: t('save-error'), description: `${description} ${t('save-retry')}`, variant: 'destructive' });
      }
    });
  };

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {sheets.length > 0 && (
        <div role="status" className="flex items-start gap-2 rounded-md bg-blue-50 px-4 py-3 text-brand-600">
          <Info aria-hidden="true" className="size-5 shrink-0" />
          <Paragraph className="m-0 text-sm leading-5 text-inherit">{bannerText}</Paragraph>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="grid w-full min-w-0 grid-cols-[minmax(0,3fr)_minmax(0,2fr)] items-center gap-3 sm:max-w-[30rem]">
          <Input
            aria-label={t('search')}
            placeholder={t('search')}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            size="small"
          />
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger aria-label={t('filter')} variant="small" className="w-full min-w-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all-results')}</SelectItem>
              {markOptions.map((mark) => (
                <SelectItem key={mark} value={mark}>
                  {t(mark)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {!visibleStudents.length ? (
        <Paragraph className="my-0 py-8 text-center text-sm text-muted-foreground">{t('no-students')}</Paragraph>
      ) : (
        <Table className="min-w-[38rem] [&_td]:px-4 [&_td]:py-2.5 [&_th]:h-10 [&_th]:text-xs">
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">#</TableHead>
              <TableHead>{t('student')}</TableHead>
              {sheets.map(({ period }) => (
                <TableHead key={period.id} className="w-[22%] min-w-36">
                  {t('attestation-number', { number: period.number })}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleStudents.map((student, index) => (
              <TableRow key={student.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{student.name}</TableCell>
                {sheets.map(({ period, canEdit }, column) => {
                  const current = rowsBySheet[column].get(student.id) ?? null;
                  const mark = markOptions.find((option) => option === current);
                  return (
                    <TableCell key={period.id}>
                      {canEdit && rowsBySheet[column].has(student.id) ? (
                        <Select
                          value={mark ?? ''}
                          disabled={pending}
                          onValueChange={(value) => handleChange(period, student, value, current)}
                        >
                          <SelectTrigger
                            className="h-9 w-full"
                            aria-label={t('result', { student: student.name, number: period.number })}
                          >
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
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};
