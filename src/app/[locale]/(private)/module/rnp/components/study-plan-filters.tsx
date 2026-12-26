'use client';

import { useTranslations } from 'next-intl';
import { useQueryStates } from 'nuqs';

import { FilterSelect } from '@/components/ui/filter-select';
import { type EntityIdName } from '@/types/models/entity-id-name';

import { studyPlanSearchParams, studyPlanViews } from '../search-params';
import { type selectStudyPlan } from '../utils/select-study-plan';

interface Props {
  filters: ReturnType<typeof selectStudyPlan>['filters'];
  groupId?: number | null;
  groups?: EntityIdName[];
}

export const StudyPlanFilters = ({ filters, groupId, groups }: Props) => {
  const t = useTranslations('private.rnp');
  const [{ view }, setQuery] = useQueryStates(studyPlanSearchParams, { shallow: false, history: 'push' });
  const handleViewChange = (value: typeof view | null) => {
    void setQuery({ view: value });
  };
  const handleGroupChange = (value: number | null) => {
    void setQuery({ groupId: value });
  };
  const handleFilterChange = (index: number, value: number | null) => {
    void setQuery({
      ...Object.fromEntries(filters.slice(index + 1).map(({ name }) => [name, null])),
      [filters[index].name]: value,
      groupId: null,
    });
  };

  return (
    <div className="mb-5 grid gap-3 lg:grid-cols-2">
      {filters.map(({ name, options, value }, index) => (
        <FilterSelect
          key={name}
          label={t(`filters.${name}`)}
          options={options}
          value={value}
          disabled={options.length <= 1}
          onChange={(next) => handleFilterChange(index, next)}
        />
      ))}
      <FilterSelect
        label={t('filters.view')}
        options={studyPlanViews.map((value) => ({ value, label: t(`views.${value}`) }))}
        value={view}
        onChange={handleViewChange}
      />
      {view === 'semesters' && !!groups?.length && (
        <FilterSelect
          label={t('filters.groupId')}
          options={groups.map(({ id, name }) => ({ value: id, label: name }))}
          value={groupId ?? null}
          disabled={groups.length === 1}
          onChange={handleGroupChange}
        />
      )}
    </div>
  );
};
