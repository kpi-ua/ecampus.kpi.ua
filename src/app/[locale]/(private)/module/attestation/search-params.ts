import { createLoader, parseAsString, parseAsStringLiteral } from 'nuqs/server';

export const lecturerAttestationSearchParams = {
  semester: parseAsStringLiteral(['1', '2']),
  load: parseAsString,
};

export const loadLecturerAttestationSearchParams = createLoader(lecturerAttestationSearchParams);
