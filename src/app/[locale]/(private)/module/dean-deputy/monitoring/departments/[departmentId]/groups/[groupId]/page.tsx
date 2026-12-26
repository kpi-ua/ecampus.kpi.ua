import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getDeputyDeanGroupDisciplines } from '@/actions/dean-deputy.actions';
import { DeputyDeanCount } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-count';
import { DeputyDeanPageLayout } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-page-layout';
import { DeputyDeanReportHeader } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-report-header';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';
import { getDeputyDeanReportPath } from '@/app/[locale]/(private)/module/dean-deputy/utils/report-path';
import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { Link } from '@/i18n/routing';
import { parseAsId } from '@/lib/search-params';

const INTL_NAMESPACE = 'private.dean-deputy';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ locale: string; departmentId: string; groupId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('navigation.group') };
}

export default async function GroupDisciplinesPage({ params }: Props) {
  const route = await params;
  const departmentId = parseAsId.parse(route.departmentId);
  const groupId = parseAsId.parse(route.groupId);
  if (departmentId === null || groupId === null) {
    notFound();
  }
  const t = await getTranslations(INTL_NAMESPACE);
  const groupDisciplines = await getDeputyDeanGroupDisciplines(groupId);

  return (
    <DeputyDeanPageLayout
      pageTitle={t('navigation.group')}
      breadcrumb={[
        getDeputyDeanReportPath({ view: DeputyDeanView.DepartmentGroups, departmentId }),
        t('navigation.groups'),
      ]}
    >
      <DeputyDeanReportHeader
        parent={{ view: DeputyDeanView.DepartmentGroups, departmentId }}
        title={[t('navigation.group'), groupDisciplines[0]?.group.name].filter(Boolean).join(' · ')}
      />
      <Show
        when={groupDisciplines.length > 0}
        fallback={<Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('columns.course')}</TableHead>
              <TableHead>{t('columns.group')}</TableHead>
              <TableHead>{t('columns.reportModule')}</TableHead>
              <TableHead>{t('columns.teachingDepartment')}</TableHead>
              <TableHead>{t('columns.sheetCount')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {groupDisciplines.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="whitespace-pre-wrap">{row.course}</TableCell>
                <TableCell className="whitespace-pre-wrap">{row.group.name}</TableCell>
                <TableCell className="whitespace-pre-wrap">
                  <Link
                    className="text-basic-blue underline"
                    href={getDeputyDeanReportPath({
                      view: DeputyDeanView.Sheets,
                      departmentId,
                      groupId: row.group.id,
                      disciplineId: row.discipline.id,
                    })}
                  >
                    {row.discipline.name}
                  </Link>
                </TableCell>
                <TableCell className="whitespace-pre-wrap">{row.teachingDepartment}</TableCell>
                <TableCell className="whitespace-pre-wrap">
                  <DeputyDeanCount value={row.sheetCount} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Show>
    </DeputyDeanPageLayout>
  );
}
