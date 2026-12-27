import { type StudyPlanFilterOptions, type StudyPlanFilterSelection } from '@/types/models/study-plan';

export const INTL_NAMESPACE = 'private.rnp';

export const GROUP_HEADING_CLASS = 'text-center [&>span]:justify-center';
export const HOUR_COLUMNS = ['classroomHours', 'lecture', 'practice', 'laboratory'] as const;

export const ASSESSMENT_COLUMNS = [
  'exam',
  'test',
  'moduleTests',
  'courseProject',
  'courseWork',
  'calculationWorks',
  'homeWorks',
  'reviews',
] as const;

export const WORKLOAD_COLUMNS = ['credits', 'totalHours', ...HOUR_COLUMNS] as const;

export const FILTER_FIELDS = [
  ['yearId', 'year'],
  ['departmentId', 'department'],
  ['educationLevelId', 'qualification'],
  ['programId', 'program'],
  ['studyFormId', 'studyMode'],
  ['planId', 'plan'],
] as const satisfies readonly (readonly [keyof StudyPlanFilterSelection, keyof StudyPlanFilterOptions])[];
