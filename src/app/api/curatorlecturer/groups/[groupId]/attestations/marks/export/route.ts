import { sort } from 'radash';

import { loadStudentAttestations } from '@/app/api/curatorlecturer/groups/[groupId]/attestations/load-student-attestations';
import { createCsvResponse } from '@/lib/csv-response';
import { formatDate } from '@/lib/utils';

interface Props {
  params: Promise<{ groupId: string }>;
}

export async function GET(request: Request, { params }: Props) {
  const attestations = await loadStudentAttestations(request, (await params).groupId);
  if (attestations instanceof Response) {
    return attestations;
  }

  const { id, yearId, semesters, t, halfYearHeader, getSemesterName, getAttestationName, getResultLabel } =
    attestations;
  const rows = [
    [halfYearHeader, t('student'), t('discipline'), t('lecturer'), t('attestation'), t('result'), t('entered-by')],
    ...semesters.flatMap((term) => {
      const semesterName = getSemesterName(term.semester);
      return term.students.flatMap((student) =>
        student.disciplines.flatMap((discipline) =>
          sort(discipline.results, (result) => result.attestationId).map((result) => [
            semesterName,
            student.fullName,
            discipline.name,
            discipline.lecturerName,
            getAttestationName(result.attestationId),
            getResultLabel(result.result),
            result.resultLecturerName ?? '',
          ]),
        ),
      );
    }),
  ];

  return createCsvResponse(rows, `attestation-marks-${id}-${yearId}-${formatDate(new Date())}.csv`);
}
