import { createLoader, parseAsStringLiteral } from 'nuqs/server';

import { parseAsId } from '@/lib/search-params';

export const lecturerAttestationSearchParams = {
  semester: parseAsStringLiteral(['1', '2']),
  load: parseAsId,
};

export const loadLecturerAttestationSearchParams = createLoader(lecturerAttestationSearchParams);
