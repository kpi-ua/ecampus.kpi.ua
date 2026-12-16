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
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Show } from '@/components/utils/show';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE, PAGE_SIZE_DEFAULT, SEARCH_DEBOUNCE_MS } from '@/lib/constants/common';
import { formatDateOrPlaceholder } from '@/lib/utils';
import { type SessionSheet, SessionSheetStatus } from '@/types/models/session-administration';

import { type SortableColumn, sessionAdministrationSearchParams, SORTABLE_COLUMNS } from '../search-params';
import { CourseFilter } from './course-filter';

const ALL_FORMS = '';
const statuses = Object.values(SessionSheetStatus);
const statusVariants: Record<SessionSheetStatus, BadgeProps['variant']> = {
  [SessionSheetStatus.Open]: 'success',
  [SessionSheetStatus.Closed]: 'neutral',
  [SessionSheetStatus.Upcoming]: 'blue',
  [SessionSheetStatus.Unscheduled]: 'yellow',
};

const includes = (value: string | null | undefined, search: string) =>
  !search.trim() || (value ?? '').toLocaleLowerCase('uk').includes(search.trim().toLocaleLowerCase('uk'));

const compareSheets = (column: SortableColumn) => (a: SessionSheet, b: SessionSheet) => {
  const left = a[column];
  const right = b[column];
  if (left === right) {
    return 0;
  }
  // Empty values (no lecturer, no date) go to the end in both directions.
  if (left === null || left === undefined || left === '') {
    return 1;
  }
  if (right === null || right === undefined || right === '') {
    return -1;
  }
  return typeof left === 'number' && typeof right === 'number'
    ? left - right
    : String(left).localeCompare(String(right), 'uk', { numeric: true });
};

interface Props {
  sheets: SessionSheet[];
}

export function SessionSheetsTable({ sheets }: Props) {
  const t = useTranslations('private.session-administration');
  const tStudyForm = useTranslations('global.enums.study-form');
  const [query, setQuery] = useQueryStates(sessionAdministrationSearchParams, { history: 'replace' });
  const lecturerView = query.employeeId !== null;
  const pageKey = lecturerView ? 'lecturerPage' : 'page';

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

  const filtered = sheets.filter(
    (sheet) =>
      (query.status.length === 0 || query.status.includes(sheet.status)) &&
      (query.retake.length === 0 || query.retake.includes(sheet.retake)) &&
      (query.form === ALL_FORMS || sheet.educationFormId === query.form) &&
      includes(sheet.group, query.group) &&
      (lecturerView || includes(sheet.lecturer, query.lecturer)),
  );
  const sorted = query.sort ? [...filtered].sort(compareSheets(query.sort)) : filtered;
  if (query.sort && query.dir === 'desc') {
    sorted.reverse();
  }
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE_DEFAULT));
  const page = Math.min(Math.max(query[pageKey], 1), pageCount);
  const rows = sorted.slice((page - 1) * PAGE_SIZE_DEFAULT, page * PAGE_SIZE_DEFAULT);

  const setFilter = (values: Partial<typeof query>, options?: Parameters<typeof setQuery>[1]) =>
    void setQuery({ ...values, [pageKey]: null }, options);
  const setSearch = (key: 'group' | 'lecturer') => (value: string) =>
    setFilter({ [key]: value }, { limitUrlUpdates: value ? debounce(SEARCH_DEBOUNCE_MS) : undefined });

  const sortHandlers = Object.fromEntries(
    SORTABLE_COLUMNS.map((column) => {
      const dir = query.sort === column ? (query.dir ?? 'asc') : null;
      const next =
        dir === null
          ? { sort: column, dir: 'asc' as const }
          : dir === 'asc'
            ? { dir: 'desc' as const }
            : { sort: null, dir: null };
      return [column, { dir, onClick: () => setFilter(next) }];
    }),
  );
  const sortableHead = (column: SortableColumn, label: string) => (
    <TableHead sortHandlers={sortHandlers} sortHeader={column} aria-sort={ariaSort(sortHandlers[column].dir)}>
      {label}
    </TableHead>
  );

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {!lecturerView && <CourseFilter />}
          <div className="flex flex-wrap items-center gap-3">
            <Label id="session-study-form">{t('educationForm')}</Label>
            <Tabs value={query.form} onValueChange={(form) => setFilter({ form })}>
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
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex w-full min-w-0 flex-wrap items-center gap-3 sm:w-auto">
            <Label htmlFor="session-sheet-status">{t('sheetStatus')}</Label>
            <MultipleSelector
              id="session-sheet-status"
              className="w-full sm:w-[28rem]"
              options={statuses.map((value) => ({ value, label: t(value) }))}
              placeholder={t('all')}
              value={query.status.map((value) => ({ value, label: t(value) }))}
              onChange={(options) => setFilter({ status: options.map(({ value }) => value as SessionSheetStatus) })}
              hideClearAllButton
            />
          </div>
          <div className="flex w-full min-w-0 flex-wrap items-center gap-3 sm:w-auto">
            <Label htmlFor="session-sheet-type">{t('retake')}</Label>
            <MultipleSelector
              id="session-sheet-type"
              className="w-full sm:w-[28rem]"
              options={retakes.map(retakeOption)}
              placeholder={t('all')}
              value={query.retake.map(retakeOption)}
              onChange={(options) => setFilter({ retake: options.map(({ value }) => Number(value)) })}
              hideClearAllButton
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex w-full min-w-0 flex-wrap items-center gap-3 sm:w-auto">
            <Label htmlFor="session-group-search">{t('group')}</Label>
            <Input
              id="session-group-search"
              className="w-full sm:w-64"
              value={query.group}
              onChange={(event) => setSearch('group')(event.target.value)}
              placeholder={t('groupSearchPlaceholder')}
            />
          </div>
          {!lecturerView && (
            <div className="flex w-full min-w-0 flex-wrap items-center gap-3 sm:w-auto">
              <Label htmlFor="session-lecturer-search">{t('lecturer')}</Label>
              <Input
                id="session-lecturer-search"
                className="w-full sm:w-80"
                value={query.lecturer}
                onChange={(event) => setSearch('lecturer')(event.target.value)}
                placeholder={t('lecturerSearchPlaceholder')}
              />
            </div>
          )}
        </div>
      </div>
      <Paragraph role="status" className="m-0 text-sm font-semibold">
        {t('count', { visible: sorted.length, total: sheets.length })}
      </Paragraph>
      <Table className="min-w-[66rem] [&_th]:h-10">
        <TableHeader>
          <TableRow>
            <TableHead>{t('rowNumber')}</TableHead>
            {sortableHead('course', t('course'))}
            <TableHead>{t('status')}</TableHead>
            {sortableHead('group', t('group'))}
            {sortableHead('opensAt', t('opensAt'))}
            {sortableHead('examAt', t('examAt'))}
            {sortableHead('closesAt', t('closesAt'))}
            {sortableHead('discipline', t('discipline'))}
            {sortableHead('lecturer', t('lecturer'))}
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
      <Show when={pageCount > 1}>
        <PaginationWithLinks
          page={page}
          pageSize={PAGE_SIZE_DEFAULT}
          totalCount={sorted.length}
          pageSearchParam={pageKey}
          shallow
        />
      </Show>
    </div>
  );
}

const ariaSort = (dir: 'asc' | 'desc' | null) =>
  dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : undefined;
