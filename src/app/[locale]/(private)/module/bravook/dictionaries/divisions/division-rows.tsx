'use client';
import { useTranslations } from 'next-intl';
import { useState, createContext, useContext, type ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { FilterSelect } from '@/components/ui/filter-select';
import { TableBody, TableRow, TableCell, TableEmptyRow } from '@/components/ui/table';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { parseAsId } from '@/lib/search-params';
import type { BravoDivisionGroups } from '@/types/models/bravo-vk';

import { divisionStatuses, divisionTypes, getDivisionPath } from '../../constants';

interface Filters {
  statusFilter: (typeof divisionStatuses)[number] | null;
  typeFilter: (typeof divisionTypes)[number] | null;
}
interface FilterProps {
  children: ReactNode;
  groups?: BravoDivisionGroups;
}
const FilterContext = createContext<{ statusFilter: Filters['statusFilter']; typeIds?: number[] }>({
  statusFilter: null,
});
export const DivisionFilters = ({ children, groups }: FilterProps) => {
  const t = useTranslations('private.bravo-vk');
  const [statusFilter, setStatusFilter] = useState<Filters['statusFilter']>(null);
  const [typeFilter, setTypeFilter] = useState<Filters['typeFilter']>(null);
  return (
    <FilterContext value={{ statusFilter, typeIds: typeFilter ? groups?.[typeFilter] : undefined }}>
      <div className="grid gap-4 lg:grid-cols-2">
        <FilterSelect
          label={t('divisionFilters.status')}
          allLabel={t('divisionFilters.all')}
          value={statusFilter}
          options={divisionStatuses.map((value) => ({ value, label: t(`divisionFilters.${value}`) }))}
          onChange={setStatusFilter}
        />
        {groups && (
          <FilterSelect
            label={t('divisionFilters.type')}
            allLabel={t('divisionFilters.all')}
            value={typeFilter}
            options={divisionTypes.map((value) => ({ value, label: t(`divisionFilters.${value}`) }))}
            onChange={setTypeFilter}
          />
        )}
      </div>
      {children}
    </FilterContext>
  );
};

interface Props {
  rows: Record<string, string>[];
}
const statusOf = (row: Record<string, string>) => (row.divisionDateEnd?.trim() ? 'closed' : 'active');
export const DivisionRows = ({ rows }: Props) => {
  const t = useTranslations('private.bravo-vk');
  const { statusFilter, typeIds } = useContext(FilterContext);
  const filtered = rows.filter(
    (row) =>
      (!statusFilter || statusOf(row) === statusFilter) && (!typeIds || typeIds.includes(Number(row.divisionTypeId))),
  );
  return (
    <TableBody>
      {!filtered.length && <TableEmptyRow colSpan={8}>{t('divisionFilters.noMatches')}</TableEmptyRow>}
      {filtered.map((row, index) => {
        const id = parseAsId.parse(row.divisionId);
        const status = statusOf(row);
        return (
          <TableRow key={id ?? index}>
            <TableCell>
              <Badge variant={status === 'active' ? 'success' : 'error'}>{t(`divisionFilters.${status}`)}</Badge>
            </TableCell>
            <TableCell>{row.divisionId || EMPTY_VALUE}</TableCell>
            <TableCell>
              {id ? (
                <Link
                  prefetch={false}
                  className="text-basic-blue underline underline-offset-2"
                  href={getDivisionPath(id)}
                >
                  {row.divisionName || EMPTY_VALUE}
                </Link>
              ) : (
                row.divisionName || EMPTY_VALUE
              )}
            </TableCell>
            <TableCell>{row.divisionTypeId || EMPTY_VALUE}</TableCell>
            <TableCell>{row.divisionParentId || EMPTY_VALUE}</TableCell>
            <TableCell>{row.divisionOrderNumber || EMPTY_VALUE}</TableCell>
            <TableCell>{row.divisionDateStart || EMPTY_VALUE}</TableCell>
            <TableCell>{row.divisionDateEnd || EMPTY_VALUE}</TableCell>
          </TableRow>
        );
      })}
    </TableBody>
  );
};
