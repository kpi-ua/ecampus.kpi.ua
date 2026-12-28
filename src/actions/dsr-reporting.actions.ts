'use server';

import { notFound } from 'next/navigation';
import { constants } from 'node:http2';
import qs from 'query-string';

import { DSR_API_PATH } from '@/app/[locale]/(private)/module/hignyak/routes';
import { campusFetch } from '@/lib/client';
import { type EducationLevel } from '@/types/enums/education-level';
import { type MasterProgramType } from '@/types/enums/master-program-type';
import {
  DsrAttestationReport,
  type DsrAttestationResult,
  type DsrDisciplineGroup,
  type DsrDisciplineGroupCount,
  type DsrStudentCountResponse,
} from '@/types/models/dsr-reporting';

async function getRows<T>(path: string) {
  const response = await campusFetch<T[]>(`${DSR_API_PATH}/attestation/${path}`);
  if (response.status === constants.HTTP_STATUS_NOT_FOUND) {
    notFound();
  }
  if (!response.ok) {
    throw new Error(`DSR reporting request failed: ${response.status}`);
  }

  return response.json();
}

const resultCounts = {
  [DsrAttestationReport.FullyAttested]: 'fullyAttestedCount',
  [DsrAttestationReport.FullyUnattested]: 'fullyUnattestedCount',
  [DsrAttestationReport.ThreeOrMoreFailures]: 'threeOrMoreFailuresCount',
} as const;

export async function getDsrStudentCounts(filters: {
  period?: number;
  report?: DsrAttestationReport;
  facultyId?: number;
  educationLevel?: EducationLevel;
  masterProgramType?: MasterProgramType;
  course?: number;
}) {
  const { report, period, ...detail } = filters;
  if (!report) {
    const path = period === undefined ? 'student-counts' : `participation?period=${period}`;
    const rows = await getRows<DsrStudentCountResponse>(path);
    return rows.map(({ faculty, ...row }) => ({
      ...row,
      faculty: faculty.name,
      facultyId: faculty.id,
      disciplineAndGroup: null,
    }));
  }

  if (report === DsrAttestationReport.MissingWorkload || report === DsrAttestationReport.MissingAttestation) {
    const missingWorkload = report === DsrAttestationReport.MissingWorkload;
    const endpoint = missingWorkload ? 'missing-workload' : 'missing-attestation';
    const query = missingWorkload ? {} : { period };
    if (detail.facultyId && detail.course) {
      const rows = await getRows<DsrDisciplineGroup>(
        qs.stringifyUrl({ url: `${endpoint}/details`, query: { ...query, ...detail } }),
      );
      return rows.map(({ discipline, group }) => ({
        faculty: '',
        facultyAbbreviation: '',
        facultyId: detail.facultyId ?? null,
        course: detail.course ?? 0,
        educationLevel: detail.educationLevel ?? null,
        masterProgramType: detail.masterProgramType ?? null,
        studentCount: 0,
        disciplineAndGroup: `${discipline.name} — ${group.name}`,
      }));
    }

    const rows = await getRows<DsrDisciplineGroupCount>(qs.stringifyUrl({ url: endpoint, query }));
    return rows.map(({ faculty, count, ...row }) => ({
      ...row,
      faculty: faculty.name,
      facultyId: faculty.id,
      studentCount: count,
      disciplineAndGroup: null,
    }));
  }

  const rows = await getRows<DsrAttestationResult>(qs.stringifyUrl({ url: 'results', query: { period } }));
  return rows.map(({ faculty, ...row }) => ({
    ...row,
    faculty: faculty.name,
    facultyId: null,
    studentCount: row[resultCounts[report]],
    disciplineAndGroup: null,
  }));
}
