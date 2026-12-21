import { getTranslations } from 'next-intl/server';
import queryString from 'query-string';

import { ATTESTATION_COLUMNS } from '@/app/[locale]/(private)/module/curatorlecturer/constants';
import {
  CuratorFilters,
  CuratorStudentAttestationSemester,
} from '@/app/[locale]/(private)/module/curatorlecturer/types';
import {
  getAttestationMarkColumns,
  getAttestationMarkKey,
} from '@/app/[locale]/(private)/module/curatorlecturer/utils/get-attestation-mark-columns';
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
  const showRepeated = attestationId === null;
  const markColumns = getAttestationMarkColumns(data);
  const severalAttestations = new Set(markColumns.map((column) => column.attestationId)).size > 1;
  const attestationNames = new Map(filters.attestations.map((attestation) => [attestation.id, attestation.name]));
  const rows = [
    [
      semesterT('half-year'),
      t('student'),
      ...(showRepeated ? [t('not-attested-twice')] : []),
      ...ATTESTATION_COLUMNS.map((column) => t(column.label)),
      ...markColumns.map((column) =>
        [
          `${column.lecturerName} — ${column.name}`,
          ...(severalAttestations ? [attestationNames.get(column.attestationId) ?? column.attestationId] : []),
        ].join(', '),
      ),
    ],
    ...data.flatMap((term) => {
      const semesterName = semesterT(term.semester === 1 ? 'first-semester' : 'second-semester');
      return term.students.map((student) => {
        const marks = new Map(
          student.disciplines.flatMap((discipline) =>
            discipline.results.map((result) => [
              getAttestationMarkKey(discipline.disciplineId, discipline.employeeId, result.attestationId),
              t(getAttestationResultLabel(result.result)),
            ]),
          ),
        );
        return [
          semesterName,
          student.fullName,
          ...(showRepeated ? [student.notAttestedTwiceCount] : []),
          student.attested,
          student.missing,
          student.notAttested,
          student.notStudying,
          ...markColumns.map((column) => marks.get(column.key) ?? ''),
        ];
      });
    }),
  ];

  return createCsvResponse(rows, `attestations-students-${id}-${yearId}-${formatDate(new Date())}.csv`);
}
