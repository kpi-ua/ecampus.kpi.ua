import { KPIIDAccountSlim } from '@/types/models/kpi-id-account';

// KPI ID OpenID Connect sign-in runs through Better Auth (src/lib/auth/better-auth.ts). See
// https://auth.kpi.ua/uk/integration.

export const KPIID_ACCOUNTS_COOKIE_NAME = 'kpi-id-accounts';

// The authorization code lives 5 minutes; this leaves the user time to sign in on KPI ID.
export const KPIID_COOKIE_MAX_AGE_SECONDS = 15 * 60;

/**
 * The claims of an identity token that Better Auth has already checked: signature, issuer, audience, lifetime, nonce.
 */
export const readIdTokenClaims = (idToken: string): Record<string, unknown> | null => {
  try {
    return JSON.parse(Buffer.from(idToken.split('.')[1], 'base64url').toString());
  } catch {
    return null;
  }
};

// A claim with several values is a JSON array, with one value it may be a bare string or number.
export const readIds = (value: unknown) =>
  (Array.isArray(value) ? value : value === undefined || value === null ? [] : [value])
    .filter((item) => typeof item === 'string' || typeof item === 'number')
    .map(String)
    .filter(Boolean);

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
