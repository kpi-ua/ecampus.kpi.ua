'use client';
import { useTranslations } from 'next-intl';

import { Select, SelectContent, SelectTrigger, SelectValue, SelectItem } from '@/components/ui/select';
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
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label htmlFor="department">{t('columns.department')}</label>
      <Select
        value={String(departmentId)}
        onValueChange={(value) => router.push(getDeputyDeanReportPath({ view, departmentId: Number(value) }))}
      >
        <SelectTrigger id="department" className="w-88 max-w-full text-left">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {departments.map((item) => (
            <SelectItem key={item.id} value={String(item.id)}>
              {item.name.trim()}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
