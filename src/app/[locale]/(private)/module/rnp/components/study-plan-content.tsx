'use client';

import { useTranslations } from 'next-intl';
import { useQueryStates } from 'nuqs';
import { useTransition } from 'react';

import { LoadingScreen } from '@/components/loading-screen';
import { FilterSelect } from '@/components/ui/filter-select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  type StudyPlanFilterOptions,
  type StudyPlanFilterSelection,
  type StudyPlanOverview,
  studyPlanViews,
} from '@/types/models/study-plan';

import { studyPlanSearchParams } from '../search-params';
import { StudyPlanTable } from './study-plan-table';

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
  overview: StudyPlanOverview;
}

export const StudyPlanContent = ({ filters, overview }: Props) => {
  const t = useTranslations('private.rnp');
  const { cycles, groupId, groups, semesters } = overview;
  const group = groups.find(({ id }) => id === groupId);
  const [isPending, startTransition] = useTransition();
  const [, setQuery] = useQueryStates(studyPlanSearchParams, { shallow: false, history: 'push', startTransition });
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
      <div className="mb-7 grid gap-x-8 gap-y-4 lg:grid-cols-2">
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
      </div>
      <Tabs defaultValue="hours">
        <TabsList aria-label={t('filters.view')} size="small" className="max-w-full flex-wrap justify-start gap-1">
          {studyPlanViews.map((section) => (
            <TabsTrigger key={section} value={section}>
              {t(`views.${section}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        {studyPlanViews.map((section) => (
          <TabsContent key={section} value={section} className="mt-5">
            {section === 'semesters' && groups.length > 0 && (
              <FilterSelect
                className="mb-5 w-fit max-w-full"
                fitContent
                label={t('filters.groupId')}
                options={groups.map(({ id, name }) => ({ value: id, label: name }))}
                value={groupId}
                disabled={groups.length === 1}
                onChange={handleGroupChange}
              />
            )}
            {isPending ? (
              <div role="status">
                <span className="sr-only">{t('loading')}</span>
                <LoadingScreen className="min-h-56" />
              </div>
            ) : (
              <StudyPlanTable cycles={cycles} view={section} group={group} semesters={semesters} />
            )}
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
};
