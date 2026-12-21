import { unique } from 'radash';

import { CuratorStudentAttestationSemester } from '../types';

export interface AttestationMarkColumn {
  key: string;
  disciplineId: number;
  employeeId: number;
  name: string;
  lecturerName: string;
  attestationId: number;
}

export const getAttestationMarkKey = (disciplineId: number, employeeId: number, attestationId: number) =>
  `${disciplineId}-${employeeId}-${attestationId}`;

export const getAttestationMarkColumns = (semesters: CuratorStudentAttestationSemester[]): AttestationMarkColumn[] =>
  unique(
    semesters.flatMap((term) =>
      term.students.flatMap((student) =>
        student.disciplines.flatMap(({ disciplineId, employeeId, name, lecturerName, results }) =>
          results.map(({ attestationId }) => ({
            key: getAttestationMarkKey(disciplineId, employeeId, attestationId),
            disciplineId,
            employeeId,
            name,
            lecturerName,
            attestationId,
          })),
        ),
      ),
    ),
    (column) => column.key,
  ).sort(
    (a, b) =>
      a.name.localeCompare(b.name, 'uk') ||
      a.lecturerName.localeCompare(b.lecturerName, 'uk') ||
      a.attestationId - b.attestationId,
  );
