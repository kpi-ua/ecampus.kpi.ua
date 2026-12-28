import qs from 'query-string';

import { saveAsBlob } from '@/lib/save-as-blob';

import { type DeputyDeanExportQuery } from '../types';

export const exportReport = async (query: DeputyDeanExportQuery, locale: string) => {
  const url = qs.stringifyUrl({ url: '/api/dean-deputy/export', query: { ...query, locale } }, { skipNull: true });
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to export report: ${response.status}`);
  }
  await saveAsBlob(response, query.report + '.csv');
};
