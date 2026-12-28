import { dash } from 'radash';

import { DsrAttestationReport } from '@/types/models/dsr-reporting';

// The Campus API still exposes this module under its original route.
export const DSR_API_PATH = '/dnvr-reporting';

export const DSR_PATH = '/module/hignyak';
export const attestationPeriods = ['1', '2', '3'] as const;
export const attestationReports = Object.values(DsrAttestationReport);
export const currentControlViews = ['groups', 'lecturers', 'statistics', 'outward', 'summary'] as const;

export type AttestationPeriod = (typeof attestationPeriods)[number];
export type CurrentControlView = (typeof currentControlViews)[number];

export function getAttestationPath(report?: DsrAttestationReport | null) {
  const path = `${DSR_PATH}/attestation`;
  return report ? `${path}/${dash(report)}` : path;
}

export function getCurrentControlPath(view?: CurrentControlView) {
  const path = `${DSR_PATH}/current-control`;
  return view ? `${path}/${view}` : path;
}
