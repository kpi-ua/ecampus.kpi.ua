'use client';

import { useTranslations } from 'next-intl';

import { useReportFilters } from '@/app/[locale]/(private)/module/attestationresults/hooks';
import { AttestationDepartment } from '@/app/[locale]/(private)/module/attestationresults/types';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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

  return (
    <div className="flex min-w-0 items-center gap-3">
      <Label className="shrink-0" htmlFor="departmentId">
        {t('departmentId')}
      </Label>
      <Select
        value={String(selectedDepartmentId)}
        onValueChange={(value) => updateFilters({ departmentId: Number(value) })}
      >
        <SelectTrigger id="departmentId" variant="small" className="min-w-0 gap-2 bg-white text-left">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {facultyDepartments.map((item) => (
            <SelectItem key={item.id} value={String(item.id)}>
              {item.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
