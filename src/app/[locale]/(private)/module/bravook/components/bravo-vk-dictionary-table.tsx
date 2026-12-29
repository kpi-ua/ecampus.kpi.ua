import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { parseAsId } from '@/lib/search-params';
import { type BravoVkDictionary } from '@/types/models/bravo-vk';

import { academicDivisionTypes, getDivisionPath } from '../constants';
import { BravoDivisionFilters } from './bravo-division-filters';

interface Props {
  isDivisionList: boolean;
  data: BravoVkDictionary;
}

export const BravoVkDictionaryTable = ({ isDivisionList, data }: Props) => {
  const t = useTranslations('private.bravo-vk');

  const [hidden, setHidden] = useState<Set<string | number>>(new Set());

  if (data.rows.length === 0) {
    return <Paragraph className="my-0 py-8 text-center text-muted-foreground">{t('emptyDictionary')}</Paragraph>;
  }

  const idColumn = data.columns.indexOf('divisionId');
  const endColumn = data.columns.indexOf('divisionDateEnd');
  const typeColumn = data.columns.indexOf('divisionTypeId');
  const statusOf = (row: BravoVkDictionary['rows'][number]) =>
    String(row[endColumn] ?? '').trim() ? 'closed' : 'active';
  const rows = isDivisionList
    ? data.rows.filter((row) => {
        const type = Number(row[typeColumn]);
        const group = academicDivisionTypes.includes(type) ? type : 'other';
        return !hidden.has(statusOf(row)) && !hidden.has(group);
      })
    : data.rows;
  return (
    <>
      {isDivisionList && <BravoDivisionFilters hidden={hidden} onChange={setHidden} />}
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
              <TableRow
                key={id ?? index}
                className={
                  status
                    ? status === 'active'
                      ? 'bg-green-50 hover:bg-green-100'
                      : 'bg-orange-50 hover:bg-orange-100'
                    : undefined
                }
              >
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
