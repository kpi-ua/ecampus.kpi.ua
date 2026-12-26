import { type StudyPlan, type StudyPlanCatalog } from '@/types/models/study-plan';

import { type loadStudyPlanSearchParams } from '../search-params';

export const studyPlanFilters = [
  ['yearId', 'year'],
  ['departmentId', 'department'],
  ['educationLevelId', 'educationLevel'],
  ['programId', 'program'],
  ['studyFormId', 'studyForm'],
  ['id', 'name'],
] as const satisfies readonly (readonly [keyof StudyPlan, keyof StudyPlan])[];

export const selectStudyPlan = (
  catalog: StudyPlanCatalog,
  query: Awaited<ReturnType<typeof loadStudyPlanSearchParams>>,
) => {
  let candidates = catalog.plans;

  const filters = studyPlanFilters.flatMap(([idKey, labelKey]) => {
    if (catalog.student && idKey !== 'yearId' && idKey !== 'id') {
      return [];
    }

    const name = idKey === 'id' ? 'planId' : idKey;
    const options = Array.from(new Map(candidates.map((plan) => [plan[idKey], plan[labelKey]])), ([value, label]) => ({
      value,
      label,
    }));
    const requested = query[name] ?? (name === 'yearId' ? catalog.currentYearId : null);
    const value = options.find((option) => option.value === requested)?.value ?? options[0]?.value ?? null;
    candidates = candidates.filter((plan) => plan[idKey] === value);

    return [{ name, options, value }];
  });

  return { filters, plan: candidates[0] };
};
