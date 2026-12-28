import { createLoader } from 'nuqs/server';

import { parseAsId } from '@/lib/search-params';

export const deansOfficeSearchParams = {
  facultyId: parseAsId,
  departmentId: parseAsId,
  course: parseAsId,
  groupId: parseAsId,
  programId: parseAsId,
  semester: parseAsId,
  periodTypeId: parseAsId,
};

export const loadDeansOfficeSearchParams = createLoader(deansOfficeSearchParams);
