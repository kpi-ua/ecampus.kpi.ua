import 'server-only';
import { getTranslations } from 'next-intl/server';
import queryString from 'query-string';

import {
  CuratorAttestationResult,
  CuratorFilters,
  CuratorStudentAttestationSemester,
} from '@/app/[locale]/(private)/module/curatorlecturer/types';
import { getAttestationResultLabel } from '@/app/[locale]/(private)/module/curatorlecturer/utils/get-attestation-result-label';
import { campusFetch } from '@/lib/client';

export const loadStudentAttestations = async (request: Request, groupId: string) => {
  const id = Number(groupId);
  const searchParams = new URL(request.url).searchParams;
  const yearId = Number(searchParams.get('yearId'));
  const semester = searchParams.get('semester');
  const attestationId = searchParams.get('attestationId');

  const query = queryString.stringify({ yearId, semester, attestationId }, { skipNull: true });
  const [response, filtersResponse] = await Promise.all([
    campusFetch<CuratorStudentAttestationSemester[]>(`/curator-lecturer/groups/${id}/attestations/students?${query}`),
    campusFetch<CuratorFilters>(`/curator-lecturer/filters?${queryString.stringify({ yearId })}`),
  ]);

  if (!response.ok) {
    return new Response(null, { status: response.status });
  }
  if (!filtersResponse.ok) {
    return new Response(null, { status: filtersResponse.status });
  }

  const [semesters, filters] = await Promise.all([response.json(), filtersResponse.json()]);
  const t = await getTranslations('private.curatorlecturer.group-curator.results');
  const semesterT = await getTranslations('private.curatorlecturer.filters');
  const attestationNames = new Map(filters.attestations.map((attestation) => [attestation.id, attestation.name]));

  return {
    id,
    yearId,
    showRepeated: attestationId === null,
    semesters,
    t,
    halfYearHeader: semesterT('half-year'),
    getSemesterName: (term: number) => semesterT(term === 1 ? 'first-semester' : 'second-semester'),
    getAttestationName: (attestation: number) => attestationNames.get(attestation) ?? attestation,
    getResultLabel: (result: CuratorAttestationResult) => t(getAttestationResultLabel(result)),
  };
};
