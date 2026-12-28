import { DeputyDeanView, DEPUTY_DEAN_PATH } from '../constants';
import { DeputyDeanQuery } from '../types';

export const getDeputyDeanReportPath = (query: DeputyDeanQuery): string => {
  const monitoringPath = `${DEPUTY_DEAN_PATH}/monitoring`;
  const departmentPath = (departmentId: number) => `${monitoringPath}/departments/${departmentId}`;
  const departmentQuery = (departmentId?: number) =>
    departmentId === undefined ? '' : `?departmentId=${departmentId}`;
  const employeePath = (employeeId: number) => `${monitoringPath}/employees/${employeeId}`;
  switch (query.view) {
    case DeputyDeanView.Groups:
      return DEPUTY_DEAN_PATH;
    case DeputyDeanView.Results:
      return `${DEPUTY_DEAN_PATH}/groups/${query.groupId}/students/${query.studentId}`;
    case DeputyDeanView.MonitoringGroups:
      return monitoringPath;
    case DeputyDeanView.DepartmentGroups:
      return departmentPath(query.departmentId);
    case DeputyDeanView.GroupLoad:
      return `${departmentPath(query.departmentId)}/groups/${query.groupId}`;
    case DeputyDeanView.EmployeeLoad:
      return `${employeePath(query.employeeId)}${departmentQuery(query.departmentId)}`;
    case DeputyDeanView.Sheets:
    case DeputyDeanView.Sheet: {
      const parent =
        query.employeeId === undefined ? departmentPath(query.departmentId) : employeePath(query.employeeId);
      const discipline = `${parent}/groups/${query.groupId}/disciplines/${query.disciplineId}`;
      const path = query.view === DeputyDeanView.Sheet ? `${discipline}/sheets/${query.monitoringId}` : discipline;
      return query.employeeId === undefined ? path : `${path}${departmentQuery(query.departmentId)}`;
    }
    case DeputyDeanView.Statistics:
      return `${departmentPath(query.departmentId)}/statistics`;
    case DeputyDeanView.OutwardStatistics:
      return `${departmentPath(query.departmentId)}/statistics/other`;
    case DeputyDeanView.Summary:
      return `${monitoringPath}/summary`;
    case DeputyDeanView.Employees:
      return `${monitoringPath}/${query.view}${departmentQuery(query.departmentId)}`;
  }
};
