import { decodeJwt, JWTPayload } from 'jose';

import { KPIIDAccountSlim } from '@/types/models/kpi-id-account';

// KPI ID OpenID Connect sign-in runs through Better Auth (src/lib/auth/better-auth.ts). See
// https://auth.kpi.ua/uk/integration.

export const KPIID_ACCOUNTS_COOKIE_NAME = 'kpi-id-accounts';

// The authorization code lives 5 minutes; this leaves the user time to sign in on KPI ID.
export const KPIID_COOKIE_MAX_AGE_SECONDS = 15 * 60;

// The error codes the failure page may show; any other one is only in the server log.
const KPIID_ERROR_CODES = [
  // KPI ID (OidcAuthorizationService and ConnectController of kpi-ua/auth.kpi.ua)
  'access_denied',
  'interaction_required',
  'invalid_request',
  'login_required',
  'server_error',
  'unauthorized_client',
  // Better Auth
  'internal_server_error',
  'invalid_callback_request',
  'invalid_code',
  'issuer_mismatch',
  'issuer_missing',
  'no_code',
  'nonce_binding_missing',
  'state_invalid',
  'state_mismatch',
  'state_not_found',
  'unable_to_get_user_info',
  // ecampus (kpi-id-accounts-plugin.ts), besides `api_<HTTP status of the Campus API>`
  'network',
  'no_accounts',
  'username_mismatch',
];

export const isKPIIDErrorCode = (value: unknown): value is string =>
  typeof value === 'string' && (KPIID_ERROR_CODES.includes(value) || /^api_\d{3}$/.test(value));

// KPI ID sends the ids as an array even for one value and leaves out a claim without values.
interface KPIIDClaims extends JWTPayload {
  student_ids?: string[];
  employee_ids?: string[];
}

/**
 * The claims of an identity token that Better Auth has already checked: signature, issuer, audience, lifetime, nonce.
 */
export const readIdTokenClaims = (idToken: string): KPIIDClaims | null => {
  try {
    return decodeJwt<KPIIDClaims>(idToken);
  } catch {
    return null;
  }
};

export const parseKPIIDAccounts = (value: string | undefined): KPIIDAccountSlim[] => {
  if (!value) {
    return [];
  }

  try {
    const accounts = JSON.parse(value);

    return Array.isArray(accounts) ? accounts.filter((account) => typeof account?.username === 'string') : [];
  } catch {
    return [];
  }
};
