import { getTranslations } from 'next-intl/server';

import { getBravoVkDictionary } from '@/actions/bravo-vk.actions';
import { Paragraph } from '@/components/typography';
import { Table, TableHeader, TableHead, TableRow, TableBody, TableCell } from '@/components/ui/table';
import { EMPTY_VALUE } from '@/lib/constants/common';

const INTL_NAMESPACE = 'private.bravo-vk';

export default async function Page() {
  const [t, rows] = await Promise.all([
    getTranslations(INTL_NAMESPACE),
    getBravoVkDictionary('work-forms').catch(() => null),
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
          <TableHead>workOrgFormId</TableHead>
          <TableHead>workOrgFormName</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow key={row.workOrgFormId || index}>
            <TableCell>{row.workOrgFormId || EMPTY_VALUE}</TableCell>
            <TableCell>{row.workOrgFormName || EMPTY_VALUE}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
