// Shown to the user as an error code and logged, so support can tell KPI ID login failures apart.
export const KPIID_FAILURE_REASONS = [
  'session-expired',
  'invalid-response',
  'access-denied',
  'kpi-id-error',
  'missing-code',
  'no-accounts',
  'username-mismatch',
  'network',
  'api',
] as const;

export type KPIIDFailureReason = (typeof KPIID_FAILURE_REASONS)[number];

export interface KPIIDFailure {
  reason: KPIIDFailureReason;
  // HTTP status of the Campus API response, set only for the 'api' reason.
  status?: number;
}
