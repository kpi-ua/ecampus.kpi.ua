import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getBravoVkDictionary, getBravoSubdivisions } from '@/actions/bravo-vk.actions';
import { Paragraph } from '@/components/typography';
import { Table, TableHeader, TableHead, TableRow, TableBody, TableCell } from '@/components/ui/table';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { parseAsId } from '@/lib/search-params';

import { BravoMapping } from '../../../components/bravo-mapping';

const INTL_NAMESPACE = 'private.bravo-vk';

interface Props {
  params: Promise<{ id: string }>;
}
export default async function Page({ params }: Props) {
  const id = parseAsId.parse((await params).id);
  if (!id) {
    notFound();
  }
  const [t, rows, subdivisions] = await Promise.all([
    getTranslations(INTL_NAMESPACE),
    getBravoVkDictionary('divisions', id).catch(() => null),
    getBravoSubdivisions().catch(() => null),
  ]);
  if (!rows) {
    return <Paragraph role="alert">{t('unavailable')}</Paragraph>;
  }
  if (!rows.length) {
    return <Paragraph className="my-0 py-8 text-center text-muted-foreground">{t('emptyDictionary')}</Paragraph>;
  }
  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>divisionId</TableHead>
            <TableHead>divisionName</TableHead>
            <TableHead>divisionTypeId</TableHead>
            <TableHead>divisionParentId</TableHead>
            <TableHead>divisionOrderNumber</TableHead>
            <TableHead>divisionOrderDate</TableHead>
            <TableHead>divisionDateStart</TableHead>
            <TableHead>divisionDateEnd</TableHead>
            <TableHead>divisionEngName</TableHead>
            <TableHead>divisionPhone</TableHead>
            <TableHead>divisionAddress</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={row.divisionId || index}>
              <TableCell>{row.divisionId || EMPTY_VALUE}</TableCell>
              <TableCell>{row.divisionName || EMPTY_VALUE}</TableCell>
              <TableCell>{row.divisionTypeId || EMPTY_VALUE}</TableCell>
              <TableCell>{row.divisionParentId || EMPTY_VALUE}</TableCell>
              <TableCell>{row.divisionOrderNumber || EMPTY_VALUE}</TableCell>
              <TableCell>{row.divisionOrderDate || EMPTY_VALUE}</TableCell>
              <TableCell>{row.divisionDateStart || EMPTY_VALUE}</TableCell>
              <TableCell>{row.divisionDateEnd || EMPTY_VALUE}</TableCell>
              <TableCell>{row.divisionEngName || EMPTY_VALUE}</TableCell>
              <TableCell>{row.divisionPhone || EMPTY_VALUE}</TableCell>
              <TableCell>{row.divisionAddress || EMPTY_VALUE}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {subdivisions ? (
        <BravoMapping id={id} subdivisions={subdivisions} />
      ) : (
        <Paragraph role="alert">{t('unavailable')}</Paragraph>
      )}
    </>
  );
}
