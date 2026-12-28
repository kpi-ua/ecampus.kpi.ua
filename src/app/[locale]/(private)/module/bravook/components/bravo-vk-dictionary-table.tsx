import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { parseAsId } from '@/lib/search-params';
import { type BravoVkDictionary } from '@/types/models/bravo-vk';

interface Props {
  onDivision?: (id: number) => void;
  data: BravoVkDictionary;
  offset: number;
}

export const BravoVkDictionaryTable = ({ onDivision, data, offset }: Props) => {
  const t = useTranslations('private.bravo-vk');

  if (data.rows.length === 0) {
    return <Paragraph className="my-0 py-8 text-center text-muted-foreground">{t('emptyDictionary')}</Paragraph>;
  }

  const idColumn = data.columns.indexOf('divisionId');

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>№</TableHead>
          {data.columns.map((column) => (
            <TableHead key={column}>{column}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.rows.map((row, index) => {
          const number = offset + index + 1;
          const id = onDivision ? parseAsId.parse(String(row[idColumn] ?? '')) : null;
          return (
            <TableRow key={number}>
              <TableCell>{number}</TableCell>
              {data.columns.map((column, cell) => {
                const value = row[cell] == null || row[cell] === '' ? EMPTY_VALUE : String(row[cell]);
                return (
                  <TableCell key={column}>
                    {onDivision && id && column === 'divisionName' ? (
                      <Button size="small" variant="tertiary" onClick={() => onDivision(id)}>
                        {value}
                      </Button>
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
