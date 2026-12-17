'use client';

import { useTranslations } from 'next-intl';

import { useReportFilters } from '@/app/[locale]/(private)/module/attestationresults/hooks';
import { AttestationDepartment } from '@/app/[locale]/(private)/module/attestationresults/types';
import { FilterSelect } from '@/components/ui/filter-select';

interface Props {
  departments: AttestationDepartment[];
  departmentId: number;
}

export const ReportDepartmentFilter = ({ departments, departmentId }: Props) => {
  const t = useTranslations('private.attestation-reports');
  const { filters, updateFilters } = useReportFilters();
  const selectedDepartmentId = filters.departmentId ?? departmentId;
  const facultyId = departments.find((department) => department.id === selectedDepartmentId)?.faculty.id;
  const facultyDepartments = departments.filter(({ faculty }) => faculty.id === facultyId);

  const handleDepartmentChange = (value: number | null) => {
    if (value !== null) {
      updateFilters({ departmentId: value });
    }
  };

  return (
    <FilterSelect
      label={t('departmentId')}
      value={selectedDepartmentId}
      options={facultyDepartments.map(({ id, name }) => ({ value: id, label: name }))}
      onChange={handleDepartmentChange}
    />
  );
};
