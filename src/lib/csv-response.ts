import 'server-only';
import { stringify } from 'csv-stringify/sync';

import { CSV_OPTIONS } from '@/lib/constants/csv';

type CsvCell = string | number | boolean | null | undefined;

export const createCsvResponse = (rows: readonly (readonly CsvCell[])[], filename: string): Response => {
  const csv = stringify(
    rows.map((row) => [...row]),
    CSV_OPTIONS,
  );
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="download.csv"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      'Cache-Control': 'private, no-store',
    },
  });
};
