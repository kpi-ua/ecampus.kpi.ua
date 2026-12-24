import { AttestationReport, AttestationReportResult } from '../types';

const getColumnKey = (result: AttestationReportResult) => `${result.discipline.id}-${result.employeeId}`;

export const getAttestationReportTables = (report: AttestationReport) =>
  report.groups.map((group) => {
    const results = report.results.filter((result) => result.groupId === group.id);
    const otherLecturerColumns = new Set(
      results
        .filter((result) => !!result.resultEmployeeId && result.resultEmployeeId !== result.employeeId)
        .map(getColumnKey),
    );
    const columns = [...new Map(results.map((result) => [getColumnKey(result), result])).values()].map((column) => ({
      ...column,
      hasOtherLecturer: otherLecturerColumns.has(getColumnKey(column)),
    }));
    const students = report.students.filter((student) => student.groupId === group.id);
    const cells = new Map(results.map((result) => [`${result.studentId}-${getColumnKey(result)}`, result]));
    return { group, columns, students, cells };
  });
