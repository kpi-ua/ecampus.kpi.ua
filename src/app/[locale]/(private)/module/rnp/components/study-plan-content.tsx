'use client';

import { useTranslations } from 'next-intl';
import { useQueryStates } from 'nuqs';
import { type ReactNode } from 'react';

import { FilterSelect } from '@/components/ui/filter-select';
import { type EntityIdName } from '@/types/models/entity-id-name';
import { type StudyPlanFilterOptions, type StudyPlanFilterSelection, studyPlanViews } from '@/types/models/study-plan';

import { studyPlanSearchParams } from '../search-params';

const filterFields = [
  ['yearId', 'year'],
  ['departmentId', 'department'],
  ['educationLevelId', 'qualification'],
  ['programId', 'program'],
  ['studyFormId', 'studyMode'],
  ['planId', 'plan'],
] as const satisfies readonly (readonly [keyof StudyPlanFilterSelection, keyof StudyPlanFilterOptions])[];

interface Props {
  filters: StudyPlanFilterOptions;
  groupId?: number | null;
  groups?: EntityIdName[];
  sections: Record<(typeof studyPlanViews)[number], ReactNode>;
}

export const StudyPlanContent = ({ filters, groupId, groups, sections }: Props) => {
  const t = useTranslations('private.rnp');
  const [{ view }, setQuery] = useQueryStates(studyPlanSearchParams, { shallow: false, history: 'push' });
  const handleViewChange = (value: typeof view | null) => {
    void setQuery({ view: value }, { shallow: true });
  };
  const handleGroupChange = (value: number | null) => {
    void setQuery({ groupId: value });
  };
  const handleFilterChange = (index: number, value: number | null) => {
    void setQuery({
      ...Object.fromEntries(filterFields.slice(index + 1).map(([name]) => [name, null])),
      [filterFields[index][0]]: value,
      groupId: null,
    });
  };

  return (
    <>
      <div className="mb-5 grid gap-3 lg:grid-cols-2">
        {filterFields.map(([name, key], index) => {
          const { options, selectedId } = filters[key];
          return (
            <FilterSelect
              key={name}
              label={t(`filters.${name}`)}
              options={options.map(({ id, name }) => ({ value: id, label: name }))}
              value={selectedId}
              disabled={options.length <= 1}
              onChange={(next) => handleFilterChange(index, next)}
            />
          );
        })}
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
      {sections[view]}
    </>
  );
};
