import { CuratorAttestationRow } from '../types';

export const getOtherMarkLecturers = (results: CuratorAttestationRow[]) => [
  ...new Set(
    results
      .filter((result) => !!result.resultEmployeeId && result.resultEmployeeId !== result.employeeId)
      .map((result) => result.resultLecturerName)
      .filter((name): name is string => !!name),
  ),
];
