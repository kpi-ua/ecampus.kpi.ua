'use client';

import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Department } from '@/types/models/department';

import { useDepartmentFilters } from '../hooks/use-department-filters';
import { EmployeesTable } from './employees-table';

interface Props {
  departments: Department[];
}

export const DepartmentFilters = ({ departments }: Props) => {
  const t = useTranslations('private.library');
  const {
    departmentId,
    employees,
    faculties,
    facultyDepartments,
    facultyId,
    isFetching,
    selectedDepartment,
    selectDepartment,
    selectFaculty,
  } = useDepartmentFilters(departments);

  const handleFacultyChange = (value: string) => {
    selectFaculty(Number(value));
  };

  const handleDepartmentChange = (value: string) => {
    selectDepartment(Number(value));
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-lg border border-neutral-divider bg-white p-5 shadow-none sm:p-6">
        <div className="grid min-w-0 gap-6 md:grid-cols-2 md:gap-8">
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="library-faculty">{t('departments.faculty')}</Label>
            <Select value={facultyId?.toString() ?? ''} onValueChange={handleFacultyChange}>
              <SelectTrigger
                id="library-faculty"
                variant="small"
                className="border-neutral-300 text-left text-sm text-neutral-900"
              >
                <SelectValue placeholder={t('departments.select-faculty')} />
              </SelectTrigger>
              <SelectContent>
                {faculties.map((faculty) => (
                  <SelectItem key={faculty.id} value={String(faculty.id)}>
                    {faculty.abbreviation ? `${faculty.name} (${faculty.abbreviation})` : faculty.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="library-department">{t('departments.name')}</Label>
            <Select
              value={departmentId?.toString() ?? ''}
              onValueChange={handleDepartmentChange}
              disabled={facultyId === undefined || facultyDepartments.length === 0}
            >
              <SelectTrigger
                id="library-department"
                variant="small"
                className="border-neutral-300 text-left text-sm text-neutral-900"
              >
                <SelectValue placeholder={t('departments.select-department')} />
              </SelectTrigger>
              <SelectContent>
                {facultyDepartments.map((department) => (
                  <SelectItem key={department.id} value={String(department.id)}>
                    {department.name} ({department.abbreviation})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>
      {isFetching && <Paragraph className="m-0 py-10 text-center text-sm text-neutral-500">{t('loading')}</Paragraph>}
      {!isFetching && selectedDepartment && (
        <div className="flex flex-col gap-6">
          {employees.length > 0 ? (
            <EmployeesTable employees={employees} departmentId={selectedDepartment.id} />
          ) : (
            <Paragraph className="m-0 py-10 text-center text-sm text-neutral-500">{t('empty')}</Paragraph>
          )}
        </div>
      )}
    </div>
  );
};
