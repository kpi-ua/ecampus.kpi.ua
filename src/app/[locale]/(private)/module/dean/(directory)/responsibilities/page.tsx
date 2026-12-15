import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { type SearchParams } from 'nuqs/server';

import { getDeanResponsibilities } from '@/actions/dean.actions';
import { Heading2 } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { type LocaleProps } from '@/types/locale-props';

import { DeanDepartmentFilter } from '../../components/dean-department-filter';
import { loadResponsibilitySearchParams } from '../../search-params';
import { getDeanDepartmentSelection } from '../../utils/dean-departments';
import { UnassignedFilter } from './components/unassigned-filter';

const INTL_NAMESPACE = 'private.dean';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return {
    title: t('responsibilities'),
  };
}

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { departmentId, unassigned } = await loadResponsibilitySearchParams(searchParams);
  const selection = await getDeanDepartmentSelection(departmentId);
  if (!selection) {
    notFound();
  }

  const { departments, selected } = selection;

  const assignments = await getDeanResponsibilities(selected?.id);
  const responsibilities = unassigned ? assignments.filter((row) => !row.responsiblePerson) : assignments;

  const t = await getTranslations(INTL_NAMESPACE);

  return (
    <Card className="grid min-w-0 gap-6 rounded-3xl p-4 sm:p-6">
      <Heading2 className="text-2xl leading-8 lg:text-2xl lg:leading-8">{t('responsibilities')}</Heading2>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <DeanDepartmentFilter departments={departments} />
        <UnassignedFilter />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('responsibility')}</TableHead>
            <TableHead>{t('department')}</TableHead>
            <TableHead>{t('responsiblePerson')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <Show when={responsibilities.length > 0} fallback={<TableEmptyRow colSpan={3}>{t('empty')}</TableEmptyRow>}>
            {responsibilities.map((row, index) => (
              <TableRow key={index}>
                <TableCell>{row.name ?? EMPTY_VALUE}</TableCell>
                <TableCell>{row.department ?? EMPTY_VALUE}</TableCell>
                <TableCell>
                  {row.responsiblePerson || (
                    <Badge variant="yellow" className="border">
                      {t('unassigned')}
                    </Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </Show>
        </TableBody>
      </Table>
    </Card>
  );
}
