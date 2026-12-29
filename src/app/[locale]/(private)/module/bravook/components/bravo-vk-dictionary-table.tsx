import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { FilterSelect } from '@/components/ui/filter-select';
import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { parseAsId } from '@/lib/search-params';
import { type BravoVkDictionary } from '@/types/models/bravo-vk';

import { divisionStatuses, divisionTypes, getDivisionPath } from '../constants';

interface Props {
  isDivisionList: boolean;
  data: BravoVkDictionary;
}

export const BravoVkDictionaryTable = ({ isDivisionList, data }: Props) => {
  const t = useTranslations('private.bravo-vk');

  const [statusFilter, setStatusFilter] = useState<(typeof divisionStatuses)[number] | null>(null);
  const [typeFilter, setTypeFilter] = useState<(typeof divisionTypes)[number]['value'] | null>(null);

  if (data.rows.length === 0) {
    return <Paragraph className="my-0 py-8 text-center text-muted-foreground">{t('emptyDictionary')}</Paragraph>;
  }

  const idColumn = data.columns.indexOf('divisionId');
  const endColumn = data.columns.indexOf('divisionDateEnd');
  const typeColumn = data.columns.indexOf('divisionTypeId');
  const statusOf = (row: BravoVkDictionary['rows'][number]) =>
    String(row[endColumn] ?? '').trim() ? 'closed' : 'active';
  const typeIds: readonly number[] | undefined = divisionTypes.find(({ value }) => value === typeFilter)?.ids;
  const rows =
    isDivisionList && (statusFilter || typeIds)
      ? data.rows.filter(
          (row) =>
            (!statusFilter || statusOf(row) === statusFilter) &&
            (!typeIds || typeIds.includes(Number(row[typeColumn]))),
        )
      : data.rows;
  return (
    <>
      {isDivisionList && (
        <div className="grid gap-4 lg:grid-cols-2">
          <FilterSelect
            label={t('divisionFilters.status')}
            allLabel={t('divisionFilters.all')}
            value={statusFilter}
            options={divisionStatuses.map((value) => ({ value, label: t(`divisionFilters.${value}`) }))}
            onChange={setStatusFilter}
          />
          <FilterSelect
            label={t('divisionFilters.type')}
            allLabel={t('divisionFilters.all')}
            value={typeFilter}
            options={divisionTypes.map(({ value }) => ({ value, label: t(`divisionFilters.${value}`) }))}
            onChange={setTypeFilter}
          />
        </div>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            {isDivisionList && <TableHead>{t('divisionFilters.status')}</TableHead>}
            {data.columns.map((column) => (
              <TableHead key={column}>{column}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableEmptyRow colSpan={data.columns.length + 1}>{t('divisionFilters.noMatches')}</TableEmptyRow>
          )}
          {rows.map((row, index) => {
            const status = isDivisionList ? statusOf(row) : null;
            const id = isDivisionList ? parseAsId.parse(String(row[idColumn] ?? '')) : null;
            return (
              <TableRow key={id ?? index}>
                {status && (
                  <TableCell>
                    <Badge variant={status === 'active' ? 'success' : 'error'}>{t(`divisionFilters.${status}`)}</Badge>
                  </TableCell>
                )}
                {data.columns.map((column, cell) => {
                  const value = row[cell] == null || row[cell] === '' ? EMPTY_VALUE : String(row[cell]);
                  return (
                    <TableCell key={column}>
                      {isDivisionList && id && column === 'divisionName' ? (
                        <Link
                          prefetch={false}
                          className="text-basic-blue underline underline-offset-2"
                          href={getDivisionPath(id)}
                        >
                          {value}
                        </Link>
                      ) : (
                        value
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </>
  );
};
