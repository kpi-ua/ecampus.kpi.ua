import { createLoader } from 'nuqs/server';

import { parseAsId } from '@/lib/search-params';

export const statisticsSearchParams = { semester: parseAsId };
export const loadStatisticsSearchParams = createLoader(statisticsSearchParams);
