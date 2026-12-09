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

export const ReportFacultyFilter = ({ departments, departmentId }: Props) => {
  const t = useTranslations('private.attestation-reports');
  const { filters, updateFilters } = useReportFilters();
  const selectedDepartmentId = filters.departmentId ?? departmentId;
  const facultyId = departments.find((department) => department.id === selectedDepartmentId)?.faculty.id;
  const faculties = [...new Map(departments.map(({ faculty }) => [faculty.id, faculty])).values()];

  return (
    <div className="flex min-w-0 items-center gap-3">
      <Label className="shrink-0" htmlFor="facultyId">
        {t('facultyId')}
      </Label>
      <Select
        value={String(facultyId ?? '')}
        onValueChange={(value) =>
          updateFilters({
            departmentId:
              departments.find((department) => department.faculty.id === Number(value))?.id ?? selectedDepartmentId,
          })
        }
      >
        <SelectTrigger id="facultyId" variant="small" className="min-w-0 gap-2 bg-white text-left">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {faculties.map((item) => (
            <SelectItem key={item.id} value={String(item.id)}>
              {item.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
