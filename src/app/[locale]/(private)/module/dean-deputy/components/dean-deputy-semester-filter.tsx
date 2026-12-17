'use client';
import { useTranslations } from 'next-intl';
import { useQueryState } from 'nuqs';

import { FilterSelect } from '@/components/ui/filter-select';

interface Props {
  semesters: number[];
}
export const DeputyDeanSemesterFilter = ({ semesters }: Props) => {
  const t = useTranslations('private.dean-deputy');
  const [semester, setSemester] = useQueryState('semester', { shallow: false });
  const handleSemesterChange = (value: string | null) => void setSemester(value);
  return (
    <FilterSelect
      className="max-w-sm"
      label={t('columns.semester')}
      allLabel={t('allSemesters')}
      value={semesters.some((value) => String(value) === semester) ? semester : null}
      options={semesters.map(String).map((value) => ({ value, label: value }))}
      onChange={handleSemesterChange}
    />
  );
};
