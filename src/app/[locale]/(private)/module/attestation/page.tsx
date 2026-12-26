import { getTranslations } from 'next-intl/server';

import {
  getLecturerAttestationLoads,
  getLecturerAttestationPeriods,
  getLecturerAttestationSheet,
} from '@/actions/lecturer-attestation.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading1, Paragraph } from '@/components/typography';
import { Card } from '@/components/ui/card';
import { LocaleProps } from '@/types/locale-props';

import { AttestationFilters } from './components/attestation-filters';
import { ResultsTable } from './components/results-table';
import { loadLecturerAttestationSearchParams } from './search-params';

const INTL_NAMESPACE = 'private.lecturer-attestation';

interface Props extends LocaleProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('title') };
}

export default async function LecturerAttestationPage({ searchParams }: Props) {
  const [t, query, periods] = await Promise.all([
    getTranslations(INTL_NAMESPACE),
    loadLecturerAttestationSearchParams(searchParams),
    getLecturerAttestationPeriods(),
  ]);

  const semesterOptions = [...new Map(periods.map((period) => [period.semester, period.studyYear.name])).entries()];
  const semester =
    semesterOptions.find(([value]) => String(value) === query.semester)?.[0] ??
    periods.find(({ isOpen }) => isOpen)?.semester ??
    periods.filter(({ hasEnded }) => hasEnded).at(-1)?.semester ??
    periods[0]?.semester;
  const visiblePeriods = periods.filter((period) => period.semester === semester);
  const studyYear = visiblePeriods[0]?.studyYear.name;
  const loads = semester ? await getLecturerAttestationLoads(semester) : [];
  const sortedLoads = loads.sort((left, right) => left.discipline.name.localeCompare(right.discipline.name, 'uk'));
  const load = sortedLoads.find(({ id }) => String(id) === query.load) ?? sortedLoads[0];
  const sheets = load
    ? await Promise.all(visiblePeriods.map(({ id }) => getLecturerAttestationSheet(load.id, id)))
    : [];
  const students = [
    ...new Map(
      sheets.flatMap(({ students }) => students.map(({ student }) => [student.id, student] as const)),
    ).values(),
  ].sort((left, right) => left.name.localeCompare(right.name, 'uk'));

  return (
    <SubLayout
      pageTitle={load?.group.name ?? t('title')}
      breadcrumbs={load ? [['/module/attestation', t('title')]] : undefined}
    >
      <Heading1 className="col-span-full mb-5 text-3xl font-semibold sm:text-4xl">{t('title')}</Heading1>
      <Card className="col-span-full flex min-w-0 flex-col gap-6 rounded-3xl p-4 shadow-sm sm:p-6">
        {load && studyYear && semester && (
          <dl className="flex flex-wrap gap-y-3 text-sm">
            <div className="flex flex-col-reverse border-r pr-5">
              <dt className="text-xs text-muted-foreground">{t('study-year')}</dt>
              <dd className="font-semibold">{studyYear}</dd>
            </div>
            <div className="flex flex-col-reverse border-r px-5">
              <dt className="text-xs text-muted-foreground">{t('semester')}</dt>
              <dd className="font-semibold">{t('semester-value', { semester })}</dd>
            </div>
            <div className="flex flex-col-reverse border-r px-5">
              <dt className="text-xs text-muted-foreground">{t('group')}</dt>
              <dd className="font-semibold">{load.group.name}</dd>
            </div>
            <div className="flex flex-col-reverse px-5">
              <dt className="text-xs text-muted-foreground">{t('responsible')}</dt>
              <dd className="font-semibold">{load.responsibleLecturer.name}</dd>
            </div>
          </dl>
        )}
        {semester ? (
          <>
            <AttestationFilters semesters={semesterOptions} semester={semester} loads={sortedLoads} loadId={load?.id} />
            {load ? (
              <ResultsTable key={load.id} load={load} sheets={sheets} students={students} />
            ) : (
              <Paragraph className="my-0 py-8 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>
            )}
          </>
        ) : (
          <Paragraph className="my-0 py-8 text-center text-sm text-muted-foreground">{t('no-periods')}</Paragraph>
        )}
      </Card>
    </SubLayout>
  );
}
