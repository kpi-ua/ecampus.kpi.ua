'use server';

import { notFound } from 'next/navigation';
import { constants } from 'node:http2';
import qs from 'query-string';

import { DSR_API_PATH } from '@/app/[locale]/(private)/module/hignyak/routes';
import { campusFetch } from '@/lib/client';
import { type EducationLevel } from '@/types/enums/education-level';
import { type MasterProgramType } from '@/types/enums/master-program-type';
import { type DsrAttestationReport, type DsrStudentCount } from '@/types/models/dsr-reporting';

export async function getDsrStudentCounts(filters: {
  period?: number;
  report?: DsrAttestationReport;
  facultyId?: number;
  educationLevel?: EducationLevel;
  masterProgramType?: MasterProgramType;
  course?: number;
}) {
  const { report, period, ...detail } = filters;
  let url = `${DSR_API_PATH}/attestation/student-counts`;
  if (report) {
    url = qs.stringifyUrl({ url: `${DSR_API_PATH}/attestation/reports/${report}`, query: { period, ...detail } });
  } else if (period !== undefined) {
    url = qs.stringifyUrl({ url: `${DSR_API_PATH}/attestation/participation`, query: { period } });
  }

  const response = await campusFetch<DsrStudentCount[]>(url);

  if (response.status === constants.HTTP_STATUS_FORBIDDEN || response.status === constants.HTTP_STATUS_NOT_FOUND) {
    notFound();
  }

  if (!response.ok) {
    throw new Error(`DSR reporting request failed: ${response.status}`);
  }

  return response.json();
}
