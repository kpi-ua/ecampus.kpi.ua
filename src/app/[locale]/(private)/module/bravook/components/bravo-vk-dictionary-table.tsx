import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { parseAsId } from '@/lib/search-params';
import { type BravoVkDictionary } from '@/types/models/bravo-vk';

import { getDivisionPath } from '../constants';

interface Props {
  linkDivisions: boolean;
  data: BravoVkDictionary;
}

export const BravoVkDictionaryTable = ({ linkDivisions, data }: Props) => {
  const t = useTranslations('private.bravo-vk');

  if (data.rows.length === 0) {
    return <Paragraph className="my-0 py-8 text-center text-muted-foreground">{t('emptyDictionary')}</Paragraph>;
  }

  const idColumn = data.columns.indexOf('divisionId');

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {data.columns.map((column) => (
            <TableHead key={column}>{column}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.rows.map((row, index) => {
          const id = linkDivisions ? parseAsId.parse(String(row[idColumn] ?? '')) : null;
          return (
            <TableRow key={index}>
              {data.columns.map((column, cell) => {
                const value = row[cell] == null || row[cell] === '' ? EMPTY_VALUE : String(row[cell]);
                return (
                  <TableCell key={column}>
                    {linkDivisions && id && column === 'divisionName' ? (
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
  );
};
