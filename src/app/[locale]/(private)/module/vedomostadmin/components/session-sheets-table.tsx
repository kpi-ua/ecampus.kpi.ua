'use client';

import { useTranslations } from 'next-intl';
import { dash } from 'radash';
import { useState } from 'react';

import { getSessionSheetRowLinks } from '@/app/[locale]/(private)/module/vedomostadmin/utils/get-session-sheet-row-links';
import { EyeRegular } from '@/app/images';
import { Paragraph } from '@/components/typography';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import MultipleSelector, { type Option } from '@/components/ui/multi-select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  [SessionSheetStatus.Unscheduled]: 'yellow',
};

interface Props {
  sheets: SessionSheet[];
  course: number;
  employeeId: string | null;
}

export function SessionSheetsTable({ sheets, course, employeeId }: Props) {
  const lecturerView = employeeId !== null;
  const t = useTranslations('private.session-administration');
  const tStudyForm = useTranslations('global.enums.study-form');
  const [selectedStatuses, setSelectedStatuses] = useState<Option[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<Option[]>([]);
  const [form, setForm] = useState('all');
  const studyModes = new Map(
    sheets
      .filter(({ educationFormId, educationForm }) => educationFormId && educationForm)
      .map(({ educationFormId, educationForm }) => [educationFormId, educationForm] as const),
  );
  const retakes = [...new Set([0, 1, 2, ...sheets.map(({ retake }) => retake)])].sort((a, b) => a - b);
  const rows = sheets.filter(
    (sheet) =>
      (selectedStatuses.length === 0 || selectedStatuses.some(({ value }) => value === sheet.status)) &&
      (selectedTypes.length === 0 || selectedTypes.some(({ value }) => value === String(sheet.retake))) &&
      (form === 'all' || sheet.educationFormId === form),
  );

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {!lecturerView && <CourseFilter />}
          <div className="flex flex-wrap items-center gap-3">
            <Label id="session-study-form">{t('educationForm')}</Label>
            <Tabs value={form} onValueChange={setForm}>
              <TabsList aria-labelledby="session-study-form" size="small" className="h-auto flex-wrap">
                <TabsTrigger value="all">{t('all')}</TabsTrigger>
                {Array.from(studyModes, ([value, studyForm]) => (
                  <TabsTrigger key={value} value={value}>
                    {tStudyForm(dash(studyForm))}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex max-w-full min-w-0 flex-wrap items-center gap-3">
            <Label htmlFor="session-sheet-status">{t('sheetStatus')}</Label>
            <MultipleSelector
              id="session-sheet-status"
              className="w-[28rem]"
              options={statuses.map((value) => ({ value, label: t(value) }))}
              placeholder={t('all')}
              value={selectedStatuses}
              onChange={setSelectedStatuses}
              hideClearAllButton
            />
          </div>
          <div className="flex max-w-full min-w-0 flex-wrap items-center gap-3">
            <Label htmlFor="session-sheet-type">{t('retake')}</Label>
            <MultipleSelector
              id="session-sheet-type"
              className="w-[28rem]"
              options={retakes.map((retake) => ({
                value: String(retake),
                label: retake === 0 ? t('main') : t('retakeOption', { number: retake }),
              }))}
              placeholder={t('all')}
              value={selectedTypes}
              onChange={setSelectedTypes}
              hideClearAllButton
            />
          </div>
        </div>
      </div>
      <Paragraph role="status" className="m-0 text-sm font-semibold">
        {t('count', { visible: rows.length, total: sheets.length })}
      </Paragraph>
      <Table className="min-w-[66rem] [&_th]:h-10">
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
          {rows.map((sheet) => {
            const { sheetHref, lecturerCellHref, lecturerLabel } = getSessionSheetRowLinks(
              sheet,
              course,
              employeeId,
              t,
            );

            return (
              <TableRow key={sheet.id + ':' + sheet.retake}>
                <TableCell>{sheet.number ?? EMPTY_VALUE}</TableCell>
                <TableCell>{sheet.course}</TableCell>
                <TableCell>
                  <Badge variant={statusVariants[sheet.status]} className="border whitespace-nowrap">
                    {t(sheet.status)}
                  </Badge>
                </TableCell>
                <TableCell className="whitespace-nowrap">{sheet.group ?? EMPTY_VALUE}</TableCell>
                <TableCell>{formatDateOrPlaceholder(sheet.opensAt)}</TableCell>
                <TableCell>{formatDateOrPlaceholder(sheet.examAt)}</TableCell>
                <TableCell>{formatDateOrPlaceholder(sheet.closesAt)}</TableCell>
                <TableCell>{sheet.discipline ?? EMPTY_VALUE}</TableCell>
                <TableCell>
                  {lecturerCellHref ? (
                    <Link className="text-basic-blue underline" href={lecturerCellHref}>
                      {lecturerLabel}
                    </Link>
                  ) : (
                    lecturerLabel
                  )}
                </TableCell>
                <TableCell>
                  <Button asChild variant="secondary" size="small" icon={<EyeRegular />} className="px-2 py-1.5">
                    <Link href={sheetHref}>{t('view')}</Link>
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
