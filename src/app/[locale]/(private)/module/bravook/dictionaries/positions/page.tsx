import { getTranslations } from 'next-intl/server';

import { getBravoVkDictionary } from '@/actions/bravo-vk.actions';
import { Paragraph } from '@/components/typography';
import { Table, TableHeader, TableHead, TableRow, TableBody, TableCell } from '@/components/ui/table';
import { EMPTY_VALUE } from '@/lib/constants/common';

const INTL_NAMESPACE = 'private.bravo-vk';

export default async function Page() {
  const [t, rows] = await Promise.all([
    getTranslations(INTL_NAMESPACE),
    getBravoVkDictionary('positions').catch(() => null),
  ]);
  if (!rows) {
    return <Paragraph role="alert">{t('unavailable')}</Paragraph>;
  }
  if (!rows.length) {
    return <Paragraph className="my-0 py-8 text-center text-muted-foreground">{t('emptyDictionary')}</Paragraph>;
  }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>positionId</TableHead>
          <TableHead>positionName</TableHead>
          <TableHead>positionClassifierCode</TableHead>
          <TableHead>positionNameEng</TableHead>
          <TableHead>positionParent</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow key={row.positionId || index}>
            <TableCell>{row.positionId || EMPTY_VALUE}</TableCell>
            <TableCell>{row.positionName || EMPTY_VALUE}</TableCell>
            <TableCell>{row.positionClassifierCode || EMPTY_VALUE}</TableCell>
            <TableCell>{row.positionNameEng || EMPTY_VALUE}</TableCell>
            <TableCell>{row.positionParent || EMPTY_VALUE}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
