import type { DeputyDeanDepartmentStatistics } from '../types';

export const filterStatisticsBySemester = (items: DeputyDeanDepartmentStatistics[], semester: number | null) => {
  const semesters = [...new Set(items.map((row) => row.semester))].sort((left, right) => left - right);
  const selectedSemester = semester !== null && semesters.includes(semester) ? semester : null;
  const rows = selectedSemester === null ? items : items.filter((row) => row.semester === selectedSemester);

  return { semesters, selectedSemester, rows };
};
