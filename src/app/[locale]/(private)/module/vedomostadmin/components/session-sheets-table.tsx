'use client';

import { useTranslations } from 'next-intl';
import { debounce, useQueryStates } from 'nuqs';
import { dash } from 'radash';

import { getSessionSheetRowLinks } from '@/app/[locale]/(private)/module/vedomostadmin/utils/get-session-sheet-row-links';
import { EyeRegular } from '@/app/images';
import { Paragraph } from '@/components/typography';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import MultipleSelector from '@/components/ui/multi-select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTableSort } from '@/hooks/use-table-sort';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE, SEARCH_DEBOUNCE_MS } from '@/lib/constants/common';
import { cn, formatDateOrPlaceholder } from '@/lib/utils';
import { type SessionSheet, SessionSheetStatus } from '@/types/models/session-administration';

import { sessionAdministrationSearchParams } from '../search-params';
import { CourseFilter } from './course-filter';

const ALL_FORMS = '';
const statuses = Object.values(SessionSheetStatus);
const statusVariants: Record<SessionSheetStatus, BadgeProps['variant']> = {
  [SessionSheetStatus.Open]: 'success',
  [SessionSheetStatus.Closed]: 'neutral',
  [SessionSheetStatus.Upcoming]: 'blue',
  [SessionSheetStatus.Unscheduled]: 'yellow',
};

type SortableColumn = 'course' | 'status' | 'group' | 'opensAt' | 'examAt' | 'closesAt' | 'discipline' | 'lecturer';
const sortableColumns: SortableColumn[] = [
  'course',
  'status',
  'group',
  'opensAt',
  'examAt',
  'closesAt',
  'discipline',
  'lecturer',
];
const sortValue = (sheet: SessionSheet, column: SortableColumn) =>
  column === 'status' ? statuses.indexOf(sheet.status) : (sheet[column] ?? '');

const includes = (value: string | null | undefined, search: string) =>
  !search.trim() || (value ?? '').toLocaleLowerCase('uk').includes(search.trim().toLocaleLowerCase('uk'));

interface Props {
  sheets: SessionSheet[];
}

export function SessionSheetsTable({ sheets }: Props) {
  const t = useTranslations('private.session-administration');
  const tStudyForm = useTranslations('global.enums.study-form');
  const [query, setQuery] = useQueryStates(sessionAdministrationSearchParams, { history: 'replace' });
  const lecturerView = query.employeeId !== null;

  const studyModes = new Map(
    sheets
      .filter(({ educationFormId, educationForm }) => educationFormId && educationForm)
      .map(({ educationFormId, educationForm }) => [educationFormId, educationForm] as const),
  );
  const retakes = [...new Set([0, 1, 2, ...sheets.map(({ retake }) => retake)])].sort((a, b) => a - b);
  const retakeOption = (retake: number) => ({
    value: String(retake),
    label: retake === 0 ? t('main') : t('retakeOption', { number: retake }),
  });

  const rows = sheets.filter(
    (sheet) =>
      (query.status.length === 0 || query.status.includes(sheet.status)) &&
      (query.retake.length === 0 || query.retake.includes(sheet.retake)) &&
      (query.form === ALL_FORMS || sheet.educationFormId === query.form) &&
      includes(sheet.group, query.group) &&
      (lecturerView || includes(sheet.lecturer, query.lecturer)),
  );

  const { sortedRows, sortHandlers } = useTableSort(rows, sortValue, sortableColumns);

  const setSearch = (key: 'group' | 'lecturer') => (value: string) =>
    void setQuery({ [key]: value }, { limitUrlUpdates: value ? debounce(SEARCH_DEBOUNCE_MS) : undefined });

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-col gap-4">
        <div
          className={cn(
            'grid min-w-0 gap-4 sm:grid-cols-[auto_minmax(0,1fr)]',
            !lecturerView && 'xl:grid-cols-[auto_auto_minmax(0,1fr)]',
          )}
        >
          {!lecturerView && <CourseFilter />}
          <div className="flex min-w-0 flex-col gap-2">
            <Label id="session-study-form">{t('educationForm')}</Label>
            <Tabs value={query.form} onValueChange={(form) => void setQuery({ form })}>
              <TabsList aria-labelledby="session-study-form" size="small" className="h-auto flex-wrap">
                <TabsTrigger value={ALL_FORMS}>{t('all')}</TabsTrigger>
                {Array.from(studyModes, ([value, studyForm]) => (
                  <TabsTrigger key={value} value={value}>
                    {tStudyForm(dash(studyForm))}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
          <Paragraph
            role="status"
            className={cn(
              'm-0 self-end text-sm font-semibold sm:justify-self-end sm:py-2',
              !lecturerView && 'sm:col-span-2 xl:col-span-1',
            )}
          >
            {t('count', { visible: rows.length, total: sheets.length })}
          </Paragraph>
        </div>
        <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="session-sheet-status">{t('sheetStatus')}</Label>
            <MultipleSelector
              id="session-sheet-status"
              className="w-full"
              options={statuses.map((value) => ({ value, label: t(value) }))}
              placeholder={t('all')}
              value={query.status.map((value) => ({ value, label: t(value) }))}
              onChange={(options) => void setQuery({ status: options.map(({ value }) => value as SessionSheetStatus) })}
              hideClearAllButton
            />
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="session-sheet-type">{t('retake')}</Label>
            <MultipleSelector
              id="session-sheet-type"
              className="w-full"
              options={retakes.map(retakeOption)}
              placeholder={t('all')}
              value={query.retake.map(retakeOption)}
              onChange={(options) => void setQuery({ retake: options.map(({ value }) => Number(value)) })}
              hideClearAllButton
            />
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="session-group-search">{t('group')}</Label>
            <Input
              id="session-group-search"
              type="search"
              className="h-10"
              value={query.group}
              onChange={(event) => setSearch('group')(event.target.value)}
              placeholder={t('groupSearchPlaceholder')}
            />
          </div>
          {!lecturerView && (
            <div className="flex min-w-0 flex-col gap-2">
              <Label htmlFor="session-lecturer-search">{t('lecturer')}</Label>
              <Input
                id="session-lecturer-search"
                type="search"
                className="h-10"
                value={query.lecturer}
                onChange={(event) => setSearch('lecturer')(event.target.value)}
                placeholder={t('lecturerSearchPlaceholder')}
              />
            </div>
          )}
        </div>
      </div>
      <Table className="min-w-[66rem] [&_th]:h-10">
        <TableHeader>
          <TableRow>
            <TableHead>{t('rowNumber')}</TableHead>
            <TableHead sortHandlers={sortHandlers} sortHeader="course">
              {t('course')}
            </TableHead>
            <TableHead sortHandlers={sortHandlers} sortHeader="status">
              {t('status')}
            </TableHead>
            <TableHead sortHandlers={sortHandlers} sortHeader="group">
              {t('group')}
            </TableHead>
            <TableHead sortHandlers={sortHandlers} sortHeader="opensAt">
              {t('opensAt')}
            </TableHead>
            <TableHead sortHandlers={sortHandlers} sortHeader="examAt">
              {t('examAt')}
            </TableHead>
            <TableHead sortHandlers={sortHandlers} sortHeader="closesAt">
              {t('closesAt')}
            </TableHead>
            <TableHead sortHandlers={sortHandlers} sortHeader="discipline">
              {t('discipline')}
            </TableHead>
            <TableHead sortHandlers={sortHandlers} sortHeader="lecturer">
              {t('lecturer')}
            </TableHead>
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
          {sortedRows.map((sheet) => {
            const { sheetHref, lecturerCellHref, lecturerLabel } = getSessionSheetRowLinks(sheet, query, t);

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
