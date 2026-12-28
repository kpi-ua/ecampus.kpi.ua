import { getTranslations } from 'next-intl/server';
import { createLoader, parseAsInteger, parseAsStringEnum, type SearchParams } from 'nuqs/server';

import { getDsrStudentCounts } from '@/actions/dsr-reporting.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2 } from '@/components/typography';
import { Card } from '@/components/ui/card';
import { parseAsId } from '@/lib/search-params';
import { EducationLevel } from '@/types/enums/education-level';
import { MasterProgramType } from '@/types/enums/master-program-type';
import { DsrAttestationReport } from '@/types/models/dsr-reporting';

import { type AttestationPeriod, attestationReports, getAttestationPath } from '../routes';
import { AttestationPeriodFilter } from './attestation-period-filter';
import { DsrNavigation } from './dsr-navigation';
import { DsrTabs } from './dsr-tabs';
import { StudentCountsTable } from './student-counts-table';
const loadSearchParams = createLoader({
  facultyId: parseAsId,
  educationLevel: parseAsStringEnum(Object.values(EducationLevel)),
  masterProgramType: parseAsStringEnum(Object.values(MasterProgramType)),
  course: parseAsInteger,
});

export async function AttestationView({
  period,
  report,
  searchParams,
}: {
  period: AttestationPeriod | null;
  report?: DsrAttestationReport;
  searchParams: SearchParams;
}) {
  const { facultyId, educationLevel, masterProgramType, course } = loadSearchParams(searchParams);
  const detail = Boolean(
    facultyId &&
    course &&
    (report === DsrAttestationReport.MissingWorkload || report === DsrAttestationReport.MissingAttestation),
  );
  const [modules, t, rows] = await Promise.all([
    getTranslations('global.modules'),
    getTranslations('private.dsr-reporting'),
    period
      ? getDsrStudentCounts({
          period: Number(period),
          report: report ?? undefined,
          facultyId: detail ? (facultyId ?? undefined) : undefined,
          educationLevel: detail ? (educationLevel ?? undefined) : undefined,
          masterProgramType: detail ? (masterProgramType ?? undefined) : undefined,
          course: detail ? (course ?? undefined) : undefined,
        })
      : [],
  ]);

  return (
    <SubLayout pageTitle={modules('hignyak')}>
      <Card className="col-span-full flex min-w-0 flex-col gap-4 p-4 sm:p-6">
        <DsrNavigation activeTab="attestation" />
        <Heading2>{t(report ?? (period ? 'participation' : 'attestationReports'))}</Heading2>
        <AttestationPeriodFilter period={period} report={report} />
        {period && (
          <DsrTabs
            activeTab={report ?? ''}
            tabs={attestationReports.map((value) => ({
              value,
              label: t(value),
              href: { pathname: getAttestationPath(value), query: { period } },
            }))}
          />
        )}
        {period && <StudentCountsTable rows={rows} report={report ?? null} period={period} detail={detail} />}
      </Card>
    </SubLayout>
  );
}
