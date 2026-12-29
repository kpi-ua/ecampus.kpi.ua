import { getTranslations } from 'next-intl/server';

import { getBravoDivisions } from '@/actions/bravo-vk.actions';
import { Paragraph } from '@/components/typography';
import { Table, TableHeader, TableHead, TableRow } from '@/components/ui/table';

import { DivisionFilters, DivisionRows } from './division-rows';

const INTL_NAMESPACE = 'private.bravo-vk';

export default async function Page() {
  const [t, data] = await Promise.all([getTranslations(INTL_NAMESPACE), getBravoDivisions().catch(() => null)]);
  if (!data) {
    return <Paragraph role="alert">{t('unavailable')}</Paragraph>;
  }
  const { rows, groups } = data;
  if (!rows.length) {
    return <Paragraph className="my-0 py-8 text-center text-muted-foreground">{t('emptyDictionary')}</Paragraph>;
  }
  return (
    <DivisionFilters groups={groups}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('divisionFilters.status')}</TableHead>
            <TableHead>divisionId</TableHead>
            <TableHead>divisionName</TableHead>
            <TableHead>divisionTypeId</TableHead>
            <TableHead>divisionParentId</TableHead>
            <TableHead>divisionOrderNumber</TableHead>
            <TableHead>divisionDateStart</TableHead>
            <TableHead>divisionDateEnd</TableHead>
          </TableRow>
        </TableHeader>
        <DivisionRows rows={rows} />
      </Table>
    </DivisionFilters>
  );
}
