import { getLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { type SearchParams } from 'nuqs/server';

import { getDeanLecturerSurveys } from '@/actions/dean.actions';
import { Heading2 } from '@/components/typography';
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Table, TableBody, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatNumber } from '@/lib/utils';
import { type LocaleProps } from '@/types/locale-props';

import { DeanDepartmentFilter } from '../../../components/dean-department-filter';
import { loadSurveySearchParams } from '../../../search-params';
import { getDeanDepartmentSelection } from '../../../utils/dean-departments';
import { LecturerSurveyDetailsTable } from './components/lecturer-survey-details-table';
import { LecturerSurveyRow } from './components/lecturer-survey-row';

const INTL_NAMESPACE = 'private.dean';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return {
    title: t('lecturerSurveys'),
  };
}

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await loadSurveySearchParams(searchParams);
  const selection = await getDeanDepartmentSelection(params.departmentId);
  if (!selection) {
    notFound();
  }

  const { departments, selected } = selection;

  const surveyPage = departments.length
    ? await getDeanLecturerSurveys({
        departmentId: selected?.id,
        page: params.page,
      })
    : null;

  const t = await getTranslations(INTL_NAMESPACE);
  const locale = await getLocale();
  const score = (value: number | null) => (value === null ? EMPTY_VALUE : formatNumber(value, 2, locale));

  const { items = [], pageSize = 1, totalCount = 0 } = surveyPage ?? {};

  return (
    <>
      <DeanDepartmentFilter departments={departments} />
      <section>
        <Heading2 className="mb-3 text-base leading-7 lg:text-base lg:leading-7">{t('lecturerSurveys')}</Heading2>
        <Table aria-label={t('lecturerSurveys')}>
          <TableHeader>
            <TableRow>
              <TableHead>{t('lecturer')}</TableHead>
              <TableHead>{t('responses')}</TableHead>
              <TableHead>{t('average')}</TableHead>
              <TableHead>{t('weightedAverage')}</TableHead>
              <TableHead className="w-16">{null}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <Show when={items.length === 0}>
              <TableEmptyRow colSpan={5}>{t('empty')}</TableEmptyRow>
            </Show>
            {items.map((survey) => (
              <LecturerSurveyRow
                key={survey.employeeId}
                lecturer={survey.lecturer}
                responses={survey.responses}
                average={score(survey.average)}
                weightedAverage={score(survey.weightedAverage)}
              >
                <LecturerSurveyDetailsTable lecturer={survey.lecturer} details={survey.details} />
              </LecturerSurveyRow>
            ))}
          </TableBody>
        </Table>
      </section>
      <Show when={totalCount > pageSize}>
        <div className="mt-4">
          <PaginationWithLinks page={params.page} pageSize={pageSize} totalCount={totalCount} />
        </div>
      </Show>
    </>
  );
}
