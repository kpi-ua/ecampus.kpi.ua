'use client';

import { useTranslations } from 'next-intl';
import { dash } from 'radash';
import { useState } from 'react';

import { CheckRegular, EyeRegular } from '@/app/images';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { cn, formatDateOrPlaceholder } from '@/lib/utils';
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
  const [hiddenStatuses, setHiddenStatuses] = useState<SessionSheetStatus[]>([]);
  const [hiddenRetakes, setHiddenRetakes] = useState<number[]>([]);
  const [form, setForm] = useState('');
  const studyModes = new Map(
    sheets
      .filter(({ educationFormId, educationForm }) => educationFormId && educationForm)
      .map(({ educationFormId, educationForm }) => [educationFormId, educationForm] as const),
  );
  const formOptions = [
    { value: '', label: t('all') },
    ...Array.from(studyModes, ([value, studyForm]) => ({ value, label: tStudyForm(dash(studyForm)) })),
  ];
  const retakes = [...new Set([0, 1, 2, ...sheets.map(({ retake }) => retake)])].sort((a, b) => a - b);
  const rows = sheets.filter(
    (sheet) =>
      !hiddenStatuses.includes(sheet.status) &&
      !hiddenRetakes.includes(sheet.retake) &&
      (!form || sheet.educationFormId === form),
  );

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {!lecturerView && <CourseFilter />}
        <fieldset className="flex flex-wrap items-center gap-3">
          <legend className="sr-only">{t('educationForm')}</legend>
          <span className="text-sm font-medium" aria-hidden="true">
            {t('educationForm')}
          </span>
          <div className="flex flex-wrap gap-1 rounded-md border border-neutral-300 p-1">
            {formOptions.map(({ value, label }) => (
              <label key={value} className="cursor-pointer">
                <input
                  type="radio"
                  name="session-study-form"
                  className="peer sr-only"
                  checked={form === value}
                  onChange={() => setForm(value)}
                />
                <span className="block rounded px-3 py-1 text-sm peer-checked:bg-basic-blue peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                  {label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">{t('sheetStatus')}</legend>
          <span className="mr-1 text-sm font-medium" aria-hidden="true">
            {t('sheetStatus')}
          </span>
          {statuses.map((status) => {
            const selected = !hiddenStatuses.includes(status);

            return (
              <Button
                key={status}
                type="button"
                variant="secondary"
                size="small"
                aria-pressed={selected}
                className={cn(
                  'px-2 py-1.5 font-medium',
                  selected && status === SessionSheetStatus.Open && 'border-green-400 bg-green-50 text-green-700',
                  selected && status === SessionSheetStatus.Upcoming && 'border-basic-blue bg-brand-00 text-basic-blue',
                )}
                onClick={() =>
                  setHiddenStatuses((previous) =>
                    previous.includes(status) ? previous.filter((item) => item !== status) : [...previous, status],
                  )
                }
              >
                {t(status)}
                {selected && <CheckRegular />}
              </Button>
            );
          })}
        </fieldset>
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">{t('retake')}</legend>
          <span className="mr-1 text-sm font-medium" aria-hidden="true">
            {t('retake')}
          </span>
          {retakes.map((retake) => {
            const selected = !hiddenRetakes.includes(retake);

            return (
              <Button
                key={retake}
                type="button"
                variant="secondary"
                size="small"
                aria-pressed={selected}
                className="px-2 py-1.5 font-medium"
                onClick={() =>
                  setHiddenRetakes((previous) =>
                    previous.includes(retake) ? previous.filter((item) => item !== retake) : [...previous, retake],
                  )
                }
              >
                {retake === 0 ? t('main') : t('retakeOption', { number: retake })}
                {selected && <CheckRegular />}
              </Button>
            );
          })}
        </fieldset>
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
