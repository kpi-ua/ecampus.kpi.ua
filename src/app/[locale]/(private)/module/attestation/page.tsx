import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';

import { getLecturerAttestationOptions, getLecturerAttestationResults } from '@/actions/lecturer-attestation.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading1, Paragraph } from '@/components/typography';
import { Card } from '@/components/ui/card';
import { LEGACY_LECTURER_ATTESTATION_PATH } from '@/lib/constants/modules';
import { LocaleProps } from '@/types/locale-props';

import { AttestationFilters } from './components/attestation-filters';
import { AttestationLoadDetails } from './components/attestation-load-details';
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
  if (process.env.APP_ENV !== 'development') {
    redirect(`${process.env.OLD_CAMPUS_URL}/${LEGACY_LECTURER_ATTESTATION_PATH}`);
  }

  const [t, query] = await Promise.all([
    getTranslations(INTL_NAMESPACE),
    loadLecturerAttestationSearchParams(searchParams),
  ]);
  const { semesters, semester, studyYear, loads, load } = await getLecturerAttestationOptions(query);
  const results = load && semester ? await getLecturerAttestationResults(load.id, semester) : null;

  return (
    <SubLayout pageTitle={t('title')}>
      <Heading1 className="col-span-full mb-5 text-3xl font-semibold sm:text-4xl">{t('title')}</Heading1>
      <Card className="col-span-full flex min-w-0 flex-col gap-6 rounded-3xl p-4 shadow-sm sm:p-6">
        {load && studyYear && semester && (
          <AttestationLoadDetails
            studyYear={studyYear}
            semester={semester}
            group={load.group.name}
            responsibleLecturer={load.responsibleLecturer.name}
          />
        )}
        {semester ? (
          <>
            <AttestationFilters semesters={semesters} semester={semester} loads={loads} loadId={load?.id} />
            {load && results ? (
              <ResultsTable key={load.id} load={load} sheets={results.sheets} students={results.students} />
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
