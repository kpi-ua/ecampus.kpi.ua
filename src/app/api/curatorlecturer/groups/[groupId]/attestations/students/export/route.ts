import { unique } from 'radash';

import { ATTESTATION_COLUMNS } from '@/app/[locale]/(private)/module/curatorlecturer/constants';
import {
  AttestationMarkColumn,
  getAttestationMarkColumns,
  getAttestationMarkKey,
} from '@/app/[locale]/(private)/module/curatorlecturer/utils/get-attestation-mark-columns';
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

  const {
    id,
    yearId,
    showRepeated,
    semesters,
    t,
    halfYearHeader,
    getSemesterName,
    getAttestationName,
    getResultLabel,
  } = attestations;
  const markColumns = getAttestationMarkColumns(semesters);
  const severalAttestations = unique(markColumns.map((column) => column.attestationId)).length > 1;
  const getHeader = (title: string, column: AttestationMarkColumn) =>
    [`${title} — ${column.name}`, ...(severalAttestations ? [getAttestationName(column.attestationId)] : [])].join(
      ', ',
    );
  const rows = [
    [
      halfYearHeader,
      t('student'),
      ...(showRepeated ? [t('not-attested-twice')] : []),
      ...ATTESTATION_COLUMNS.map((column) => t(column.label)),
      ...markColumns.flatMap((column) => [
        getHeader(column.lecturerName, column),
        ...(column.hasOtherLecturer ? [getHeader(t('entered-by'), column)] : []),
      ]),
    ],
    ...semesters.flatMap((term) => {
      const semesterName = getSemesterName(term.semester);
      return term.students.map((student) => {
        const marks = new Map(
          student.disciplines.flatMap((discipline) =>
            discipline.results.map((result) => [
              getAttestationMarkKey(discipline.disciplineId, discipline.employeeId, result.attestationId),
              { label: getResultLabel(result.result), lecturer: result.resultLecturerName ?? '' },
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
          ...markColumns.flatMap((column) => {
            const mark = marks.get(column.key);
            return [mark?.label ?? '', ...(column.hasOtherLecturer ? [mark?.lecturer ?? ''] : [])];
          }),
        ];
      });
    }),
  ];

  return createCsvResponse(rows, `attestations-students-${id}-${yearId}-${formatDate(new Date())}.csv`);
}
