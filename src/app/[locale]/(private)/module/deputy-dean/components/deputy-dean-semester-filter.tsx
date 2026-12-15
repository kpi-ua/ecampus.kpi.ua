'use client';
import { useTranslations } from 'next-intl';
import { useQueryState } from 'nuqs';

import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

interface Props {
  semesters: number[];
}
export const DeputyDeanSemesterFilter = ({ semesters }: Props) => {
  const t = useTranslations('private.deputy-dean');
  const [semester, setSemester] = useQueryState('semester', { shallow: false });
  const selected = semesters.find((value) => String(value) === semester);
  return (
    <div className="flex items-center gap-3">
      <label htmlFor="semester">{t('columns.semester')}</label>
      <Select
        value={selected?.toString() ?? 'all'}
        onValueChange={(value) => void setSemester(value === 'all' ? null : value)}
      >
        <SelectTrigger id="semester" className="w-60 max-w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t('allSemesters')}</SelectItem>
          {semesters.map((item) => (
            <SelectItem key={item} value={String(item)}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
