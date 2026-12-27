'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { FilterSelect } from '@/components/ui/filter-select';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import { type LecturerSessionSheet } from '@/types/models/lecturer-session';
import { SessionSheetStatus } from '@/types/models/session-administration';

import { lecturerSheetPath } from '../utils/sheet-path';

interface Props {
  sheets: LecturerSessionSheet[];
}

export const LecturerSheetsTable = ({ sheets }: Props) => {
  const t = useTranslations('private.session-administration');

  const session = useTranslations('private.lecturer-session');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<SessionSheetStatus | null>(null);
  const search = query.trim().toLocaleLowerCase();
  const visibleSheets = sheets.filter(
    (sheet) =>
      (status === null || sheet.status === status) &&
      [
        sheet.number,
        sheet.discipline.name,
        sheet.group,
        String(sheet.course),
        sheet.assessment.name,
        formatDate(sheet.opensAt),
        formatDate(sheet.examAt),
        formatDate(sheet.closesAt),
      ].some((value) => value.toLocaleLowerCase().includes(search)),
  );

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="w-full sm:w-72">
          <Input
            size="small"
            aria-label={session('sheetSearch')}
            placeholder={session('sheetSearch')}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <FilterSelect
          label={t('status')}
          allLabel={t('all')}
          value={status}
          onChange={setStatus}
          options={Object.values(SessionSheetStatus).map((value) => ({ value, label: t(value) }))}
        />
      </div>
      {visibleSheets.length === 0 ? (
        <Paragraph className="my-0 py-8 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>
      ) : (
        <Table className="min-w-[58rem] [&_td]:px-4 [&_td]:py-2.5 [&_th]:h-10 [&_th]:px-4">
          <TableHeader>
            <TableRow>
              <TableHead>{t('number')}</TableHead>
              <TableHead>{t('discipline')}</TableHead>
              <TableHead>{t('group')}</TableHead>
              <TableHead>{t('course')}</TableHead>
              <TableHead>{t('assessment')}</TableHead>
              <TableHead>{t('retake')}</TableHead>
              <TableHead>{t('opensAt')}</TableHead>
              <TableHead>{t('examAt')}</TableHead>
              <TableHead>{t('closesAt')}</TableHead>
              <TableHead>{t('status')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleSheets.map((sheet) => (
              <TableRow key={lecturerSheetPath(sheet.id, sheet.retake)}>
                <TableCell>
                  <Link className="text-basic-blue underline" href={lecturerSheetPath(sheet.id, sheet.retake)}>
                    {sheet.number || sheet.id}
                  </Link>
                </TableCell>
                <TableCell>{sheet.discipline.name || EMPTY_VALUE}</TableCell>
                <TableCell>{sheet.group || EMPTY_VALUE}</TableCell>
                <TableCell>{sheet.course || EMPTY_VALUE}</TableCell>
                <TableCell>{sheet.assessment.name || EMPTY_VALUE}</TableCell>
                <TableCell>{sheet.retake === 0 ? t('main') : t('retakeOption', { number: sheet.retake })}</TableCell>
                <TableCell className="whitespace-nowrap">{formatDate(sheet.opensAt)}</TableCell>
                <TableCell className="whitespace-nowrap">{formatDate(sheet.examAt)}</TableCell>
                <TableCell className="whitespace-nowrap">{formatDate(sheet.closesAt)}</TableCell>
                <TableCell>
                  <Badge variant={sheet.status === SessionSheetStatus.Open ? 'success' : 'neutral'}>
                    {t(sheet.status)}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};
