'use client';
import { useTranslations } from 'next-intl';
import { useQueryState } from 'nuqs';

import { FilterSelect } from '@/components/ui/filter-select';

import { statisticsSearchParams } from '../search-params';

interface Props {
  semesters: number[];
  selectedSemester: number | null;
}
export const DeputyDeanSemesterFilter = ({ semesters, selectedSemester }: Props) => {
  const t = useTranslations('private.dean-deputy');
  const [, setSemester] = useQueryState('semester', statisticsSearchParams.semester.withOptions({ shallow: false }));
  const handleSemesterChange = (value: number | null) => void setSemester(value);
  return (
    <FilterSelect
      className="max-w-sm"
      label={t('columns.semester')}
      allLabel={t('allSemesters')}
      value={selectedSemester}
      options={semesters.map((value) => ({ value, label: String(value) }))}
      onChange={handleSemesterChange}
    />
  );
};
