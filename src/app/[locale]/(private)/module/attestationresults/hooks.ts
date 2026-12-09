'use client';

import { useQueryStates } from 'nuqs';

import { attestationReportSearchParams } from './search-params';
import { AttestationReportQuery } from './types';

export const useReportFilters = () => {
  const [filters, setFilters] = useQueryStates(attestationReportSearchParams, { shallow: false, history: 'push' });

  const updateFilters = (
    update: Partial<Pick<AttestationReportQuery, 'departmentId' | 'yearId' | 'semester' | 'attestationId'>>,
  ) => {
    void setFilters({ ...update, groupId: null, course: null, studentId: null });
  };

  return { filters, updateFilters };
};
