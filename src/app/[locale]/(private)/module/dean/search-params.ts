import { createLoader, createParser, parseAsBoolean, parseAsString } from 'nuqs/server';

import { parseAsId } from '@/lib/search-params';

export const departmentSearchParams = { departmentId: parseAsId };
export const surveySearchParams = { ...departmentSearchParams, page: parseAsId.withDefault(1) };
export const studentSearchParams = {
  ...surveySearchParams,
  course: createParser({
    parse(value) {
      const course = parseAsId.parse(value);
      return course !== null && course <= 12 ? course : null;
    },
    serialize: String,
  }),
  group: parseAsString,
};
export const unassignedSearchParam = parseAsBoolean.withDefault(false);
export const loadResponsibilitySearchParams = createLoader({
  ...departmentSearchParams,
  unassigned: unassignedSearchParam,
});

export const loadDepartmentSearchParams = createLoader(departmentSearchParams);
export const loadSurveySearchParams = createLoader(surveySearchParams);
export const loadStudentSearchParams = createLoader(studentSearchParams);
