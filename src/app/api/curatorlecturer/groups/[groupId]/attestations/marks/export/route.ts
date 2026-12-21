import { getTranslations } from 'next-intl/server';
import queryString from 'query-string';

import {
  CuratorFilters,
  CuratorStudentAttestationSemester,
} from '@/app/[locale]/(private)/module/curatorlecturer/types';
import { getAttestationResultLabel } from '@/app/[locale]/(private)/module/curatorlecturer/utils/get-attestation-result-label';
import { campusFetch } from '@/lib/client';
import { createCsvResponse } from '@/lib/csv-response';
import { formatDate } from '@/lib/utils';

interface Props {
  params: Promise<{ groupId: string }>;
}

export async function GET(request: Request, { params }: Props) {
  const { groupId } = await params;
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

  const [data, filters] = await Promise.all([response.json(), filtersResponse.json()]);
  const t = await getTranslations('private.curatorlecturer.group-curator.results');
  const semesterT = await getTranslations('private.curatorlecturer.filters');
  const attestationNames = new Map(filters.attestations.map((attestation) => [attestation.id, attestation.name]));
  const rows = [
    [semesterT('half-year'), t('student'), t('discipline'), t('lecturer'), t('attestation'), t('result')],
    ...data.flatMap((term) => {
      const semesterName = semesterT(term.semester === 1 ? 'first-semester' : 'second-semester');
      return term.students.flatMap((student) =>
        student.disciplines.flatMap((discipline) =>
          [...discipline.results]
            .sort((a, b) => a.attestationId - b.attestationId)
            .map((result) => [
              semesterName,
              student.fullName,
              discipline.name,
              discipline.lecturerName,
              attestationNames.get(result.attestationId) ?? result.attestationId,
              t(getAttestationResultLabel(result.result)),
            ]),
        ),
      );
    }),
  ];

  return createCsvResponse(rows, `attestation-marks-${id}-${yearId}-${formatDate(new Date())}.csv`);
}
