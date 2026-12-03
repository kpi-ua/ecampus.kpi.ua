'use client';

import { useTranslations } from 'next-intl';
import { dash } from 'radash';
import { useState } from 'react';

import { EyeRegular } from '@/app/images';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDateOrPlaceholder } from '@/lib/utils';
import { type SessionSheet, SessionSheetStatus } from '@/types/models/session-administration';

import { CourseFilter } from './course-filter';

const statuses = Object.values(SessionSheetStatus);
const statusVariants: Record<SessionSheetStatus, BadgeProps['variant']> = {
  [SessionSheetStatus.Open]: 'success',
  [SessionSheetStatus.Closed]: 'neutral',
  [SessionSheetStatus.Upcoming]: 'blue',
  [SessionSheetStatus.Unscheduled]: 'default',
};

interface Props {
  sheets: SessionSheet[];
  course: number;
  lecturerView: boolean;
}

export function SessionSheetsTable({ sheets, course, lecturerView }: Props) {
  const t = useTranslations('private.session-administration');
  const tStudyForm = useTranslations('global.enums.study-form');
  const [status, setStatus] = useState('all');
  const [sheetType, setSheetType] = useState('all');
  const [form, setForm] = useState('all');
  const studyModes = new Map(
    sheets
      .filter(({ educationFormId, educationForm }) => educationFormId && educationForm)
      .map(({ educationFormId, educationForm }) => [educationFormId, educationForm] as const),
  );
  const retakes = [...new Set([0, 1, 2, ...sheets.map(({ retake }) => retake)])].sort((a, b) => a - b);
  const rows = sheets.filter(
    (sheet) =>
      (status === 'all' || sheet.status === status) &&
      (sheetType === 'all' || String(sheet.retake) === sheetType) &&
      (form === 'all' || sheet.educationFormId === form),
  );

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {!lecturerView && <CourseFilter />}
        <div className="flex items-center gap-3">
          <Label htmlFor="session-study-form">{t('educationForm')}</Label>
          <Select value={form} onValueChange={setForm}>
            <SelectTrigger id="session-study-form" variant="small">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')}</SelectItem>
              {Array.from(studyModes, ([value, studyForm]) => (
                <SelectItem key={value} value={value}>
                  {tStudyForm(dash(studyForm))}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-3">
          <Label htmlFor="session-sheet-status">{t('sheetStatus')}</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger id="session-sheet-status" variant="small">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')}</SelectItem>
              {statuses.map((value) => (
                <SelectItem key={value} value={value}>
                  {t(value)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-3">
          <Label htmlFor="session-sheet-type">{t('retake')}</Label>
          <Select value={sheetType} onValueChange={setSheetType}>
            <SelectTrigger id="session-sheet-type" variant="small">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')}</SelectItem>
              {retakes.map((retake) => (
                <SelectItem key={retake} value={String(retake)}>
                  {retake === 0 ? t('main') : t('retakeOption', { number: retake })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <Table className="min-w-[66rem]">
        <TableHeader>
          <TableRow>
            <TableHead>{t('rowNumber')}</TableHead>
            <TableHead>{t('course')}</TableHead>
            <TableHead>{t('status')}</TableHead>
            <TableHead>{t('group')}</TableHead>
            <TableHead>{t('opensAt')}</TableHead>
            <TableHead>{t('examAt')}</TableHead>
            <TableHead>{t('closesAt')}</TableHead>
            <TableHead>{t('discipline')}</TableHead>
            <TableHead>{t('lecturer')}</TableHead>
            <TableHead>{t('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={10} className="text-center text-muted-foreground">
                {t('empty')}
              </TableCell>
            </TableRow>
          )}
          {rows.map((sheet) => (
            <TableRow key={sheet.id + ':' + sheet.retake}>
              <TableCell>{sheet.number ?? EMPTY_VALUE}</TableCell>
              <TableCell>{sheet.course}</TableCell>
              <TableCell>
                <Badge variant={statusVariants[sheet.status]} className="border whitespace-nowrap">
                  {t(sheet.status)}
                </Badge>
              </TableCell>
              <TableCell>{sheet.group ?? EMPTY_VALUE}</TableCell>
              <TableCell>{formatDateOrPlaceholder(sheet.opensAt)}</TableCell>
              <TableCell>{formatDateOrPlaceholder(sheet.examAt)}</TableCell>
              <TableCell>{formatDateOrPlaceholder(sheet.closesAt)}</TableCell>
              <TableCell>{sheet.discipline ?? EMPTY_VALUE}</TableCell>
              <TableCell>
                {!lecturerView && sheet.employeeId && sheet.employeeId !== '0' ? (
                  <Link
                    className="text-basic-blue underline"
                    href={{ pathname: '/module/vedomostadmin', query: { employeeId: sheet.employeeId } }}
                  >
                    {sheet.lecturer ?? EMPTY_VALUE}
                  </Link>
                ) : (
                  (sheet.lecturer ?? EMPTY_VALUE)
                )}
              </TableCell>
              <TableCell>
                <Button asChild variant="secondary" size="small" icon={<EyeRegular />} className="px-2 py-1.5">
                  <Link
                    href={{
                      pathname: '/module/vedomostadmin/sheets/' + encodeURIComponent(sheet.id) + '/' + sheet.retake,
                      query: { course: lecturerView ? 0 : course },
                    }}
                  >
                    {t('view')}
                  </Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
