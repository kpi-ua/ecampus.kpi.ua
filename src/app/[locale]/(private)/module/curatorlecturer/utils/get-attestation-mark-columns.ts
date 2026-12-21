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

export const getAttestationMarkColumns = (semesters: CuratorStudentAttestationSemester[]): AttestationMarkColumn[] => {
  const columns = new Map<string, AttestationMarkColumn>();
  for (const term of semesters) {
    for (const student of term.students) {
      for (const discipline of student.disciplines) {
        for (const { attestationId } of discipline.results) {
          const key = getAttestationMarkKey(discipline.disciplineId, discipline.employeeId, attestationId);
          if (!columns.has(key)) {
            columns.set(key, {
              key,
              disciplineId: discipline.disciplineId,
              employeeId: discipline.employeeId,
              name: discipline.name,
              lecturerName: discipline.lecturerName,
              attestationId,
            });
          }
        }
      }
    }
  }
  return [...columns.values()].sort(
    (a, b) =>
      a.name.localeCompare(b.name, 'uk') ||
      a.lecturerName.localeCompare(b.lecturerName, 'uk') ||
      a.attestationId - b.attestationId,
  );
};
