// KPI ID OpenID Connect sign-in runs through Better Auth (src/lib/auth/better-auth.ts). See
// https://auth.kpi.ua/uk/integration.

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
