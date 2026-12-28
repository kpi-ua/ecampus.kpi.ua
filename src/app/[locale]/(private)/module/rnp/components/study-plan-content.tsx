'use client';

import { useTranslations } from 'next-intl';
import { useQueryStates } from 'nuqs';
import { useTransition } from 'react';

import { LoadingScreen } from '@/components/loading-screen';
import { FilterSelect } from '@/components/ui/filter-select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Show } from '@/components/utils/show';
import { type StudyPlanFilterOptions, type StudyPlanOverview } from '@/types/models/study-plan';

import { FILTER_FIELDS } from '../constants';
import { studyPlanSearchParams } from '../search-params';
import { toSelectOptions, getFilterChange } from '../utils';
import { StudyPlanAssessmentsTable } from './study-plan-assessments-table';
import { StudyPlanSemesterHoursTable } from './study-plan-semester-hours-table';
import { StudyPlanWorkloadTable } from './study-plan-workload-table';

interface Props {
  filters: StudyPlanFilterOptions;
  overview: StudyPlanOverview;
}

export const StudyPlanContent = ({ filters, overview }: Props) => {
  const t = useTranslations('private.rnp');
  const { cycles, groupName, groups, semesters } = overview;
  const group = groups.find(({ name }) => name === groupName);
  const [isPending, startTransition] = useTransition();
  const [, setQuery] = useQueryStates(studyPlanSearchParams, { shallow: false, history: 'push', startTransition });
  const handleGroupChange = (value: string | null) => {
    void setQuery({ groupName: value });
  };
  const handleFilterChange = (index: number, value: number | null) => {
    void setQuery(getFilterChange(index, value));
  };

  const loading = (
    <div role="status">
      <span className="sr-only">{t('loading')}</span>
      <LoadingScreen className="mt-5 min-h-56" />
    </div>
  );

  return (
    <>
      <div className="mb-7 grid gap-x-8 gap-y-4 lg:grid-cols-2">
        {FILTER_FIELDS.map(([name, key], index) => {
          const { options, selectedId } = filters[key];
          return (
            <FilterSelect
              key={name}
              label={t(`filters.${name}`)}
              options={toSelectOptions(options)}
              value={selectedId}
              disabled={options.length <= 1}
              onChange={(next) => handleFilterChange(index, next)}
            />
          );
        })}
      </div>
      <Tabs defaultValue="hours">
        <TabsList aria-label={t('filters.view')} size="small" className="max-w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="hours">{t('views.hours')}</TabsTrigger>
          <TabsTrigger value="controls">{t('views.controls')}</TabsTrigger>
          <TabsTrigger value="semesters">{t('views.semesters')}</TabsTrigger>
        </TabsList>
        <Show when={!isPending} fallback={loading}>
          <TabsContent value="hours" className="mt-5">
            <StudyPlanWorkloadTable cycles={cycles} />
          </TabsContent>
          <TabsContent value="controls" className="mt-5">
            <StudyPlanAssessmentsTable cycles={cycles} />
          </TabsContent>
          <TabsContent value="semesters" className="mt-5">
            <Show when={groups.length > 0}>
              <FilterSelect
                className="mb-5 w-fit max-w-full"
                label={t('filters.groupName')}
                options={groups.map(({ name }) => ({ value: name, label: name }))}
                value={groupName}
                disabled={groups.length === 1}
                onChange={handleGroupChange}
              />
            </Show>
            <StudyPlanSemesterHoursTable cycles={cycles} group={group} semesters={semesters} />
          </TabsContent>
        </Show>
      </Tabs>
    </>
  );
};
