import qs from 'query-string';

import { saveAsBlob } from '@/lib/save-as-blob';

export const exportReport = async (kind: string, locale: string, query?: Record<string, number | null>) => {
  const url = qs.stringifyUrl(
    { url: `/api/deans-office/export/${kind}`, query: { ...query, locale } },
    { skipNull: true },
  );
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to export report: ${response.status}`);
  }
  await saveAsBlob(response, `deans-office-${kind}.csv`);
};
