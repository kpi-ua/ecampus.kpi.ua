import { getTranslations } from 'next-intl/server';

import { getAttestationResults } from '@/actions/attestation.actions';
import { AttestationHeader } from '@/app/[locale]/(private)/module/student-attestation/components/attestation-header';
import { LecturerItemCell } from '@/app/[locale]/(private)/module/studysheet/[id]/components/lecturer-item-cell';
import { Paragraph } from '@/components/typography';
import { AttestationBadge } from '@/components/ui/attestation-badge';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link } from '@/i18n/routing';
import { AttestationResult } from '@/types/enums/attestation-result';
import { LocaleProps } from '@/types/locale-props';
import { Attestation } from '@/types/models/attestation-results/attestation-result';

const INTL_NAMESPACE = 'private.student-attestation';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });

  return {
    title: t('title'),
  };
}

const SEMESTERS = [1, 2];
const ATTESTATION_NUMBERS = [1, 2];

export default async function AttestationResultsPage() {
  const results = await getAttestationResults();

  const t = await getTranslations(INTL_NAMESPACE);

  const getAttestationResult = (attestations: Attestation[], semester: number, number: number) => {
    const attestation = attestations.find((att) => att.semester === semester && att.number === number);
    return attestation ? attestation.result : null;
  };

  const hasResults = results.some((result) =>
    SEMESTERS.some((semester) =>
      ATTESTATION_NUMBERS.some((number) => getAttestationResult(result.attestations, semester, number) !== null),
    ),
  );

  return (
    <Card className="rounded-b-6 col-span-full w-full bg-white p-6 xl:col-span-5">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('subject')}</TableHead>
            <TableHead>{t('lecturer')}</TableHead>
            {SEMESTERS.map((semester) =>
              ATTESTATION_NUMBERS.map((number) => (
                <AttestationHeader key={`${semester}-${number}`} attestationNumber={number} semesterNumber={semester} />
              )),
            )}
          </TableRow>
        </TableHeader>

        <TableBody>
          {!hasResults ? (
            <TableRow className="hover:bg-white">
              <TableCell colSpan={6} className="h-[212px] text-center text-neutral-500">
                <Paragraph className="m-0 text-lg font-semibold">{t('empty.title')}</Paragraph>
                <Paragraph className="m-0 mt-2 text-base">{t('empty.description')}</Paragraph>
              </TableCell>
            </TableRow>
          ) : (
            results.map((result, index) => (
              <TableRow key={index}>
                <TableCell className="max-w-[336px] min-w-[200px]">
                  {result.id ? (
                    <Link
                      className="text-sm font-medium text-basic-black underline"
                      href={`/module/studysheet/${result.id}`}
                    >
                      {result.name}
                    </Link>
                  ) : (
                    <span className="text-sm font-medium text-basic-black">{result.name}</span>
                  )}
                </TableCell>

                <TableCell className="max-w-[360px]">
                  <LecturerItemCell photo={result.lecturer.photo} fullName={result.lecturer.fullName} />
                </TableCell>
                {SEMESTERS.map((semester) =>
                  ATTESTATION_NUMBERS.map((number) => {
                    const currentResult = getAttestationResult(result?.attestations, semester, number);
                    return (
                      <TableCell key={`${semester}-${number}`}>
                        {currentResult !== null && (
                          <AttestationBadge
                            className="flex justify-center border"
                            result={currentResult ? AttestationResult.Attested : AttestationResult.NotAttested}
                          >
                            {t(currentResult ? 'success-attestation' : 'fail-attestation')}
                          </AttestationBadge>
                        )}
                      </TableCell>
                    );
                  }),
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Card>
  );
}
