'use client';
import { useTranslations } from 'next-intl';

import { FilterSelect } from '@/components/ui/filter-select';
import { useRouter } from '@/i18n/routing';

import { DeputyDeanView } from '../constants';
import { DeputyDeanDepartment } from '../types';
import { getDeputyDeanReportPath } from '../utils/report-path';

interface Props {
  departments: DeputyDeanDepartment[];
  departmentId: number;
  view: DeputyDeanView.DepartmentEmployees | DeputyDeanView.Summary;
}
export const DeputyDeanDepartmentFilter = ({ departments, departmentId, view }: Props) => {
  const router = useRouter();
  const t = useTranslations('private.deputy-dean');
  const handleDepartmentChange = (value: number | null) => {
    if (value !== null) {
      router.push(getDeputyDeanReportPath({ view, departmentId: value }));
    }
  };
  return (
    <FilterSelect
      className="max-w-md"
      label={t('columns.department')}
      value={departmentId}
      options={departments.map(({ id, name }) => ({ value: id, label: name.trim() }))}
      onChange={handleDepartmentChange}
    />
  );
};
