import 'server-only';
import JWT, { JwtPayload } from 'jsonwebtoken';
import { createPublicKey, JsonWebKey, KeyObject } from 'node:crypto';

import { BFF_ISSUER, MOBILE_API_ISSUER } from './constants';

// Service tokens of mobile-api, checked against its JWKS: kept up to 10 minutes, fetched again for an unknown key id,
// but at most once a minute, so tokens with random key ids cannot make ecampus hammer mobile-api.
const JWKS_MAX_AGE_MILLISECONDS = 10 * 60 * 1000;
const JWKS_MIN_REFETCH_MILLISECONDS = 60 * 1000;
const JWKS_TIMEOUT_MILLISECONDS = 5000;
const CLOCK_TOLERANCE_SECONDS = 30;

let keys = new Map<string, KeyObject>();
let fetchedAt = 0;
let attemptedAt = 0;
let pending: Promise<void> | undefined;

const fetchJwks = async () => {
  const url = process.env.MOBILE_API_JWKS_URL;

  if (!url) {
    throw new Error('MOBILE_API_JWKS_URL is not configured.');
  }

  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(JWKS_TIMEOUT_MILLISECONDS) });

  if (!response.ok) {
    throw new Error(`mobile-api JWKS answered ${response.status}.`);
  }

  const { keys: jwks } = (await response.json()) as { keys?: (JsonWebKey & { kid?: string; alg?: string })[] };
  const next = new Map<string, KeyObject>();

  for (const jwk of jwks ?? []) {
    if (jwk.kid && jwk.kty === 'EC' && jwk.crv === 'P-256' && (!jwk.alg || jwk.alg === 'ES256')) {
      next.set(jwk.kid, createPublicKey({ key: jwk, format: 'jwk' }));
    }
  }

  keys = next;
  fetchedAt = Date.now();
};

const refresh = () => {
  attemptedAt = Date.now();
  pending ??= fetchJwks().finally(() => {
    pending = undefined;
  });

  return pending;
};

const getKey = async (kid: string) => {
  const isStale = Date.now() - fetchedAt > JWKS_MAX_AGE_MILLISECONDS;
  const mayRefetch = Date.now() - attemptedAt > JWKS_MIN_REFETCH_MILLISECONDS;

  if (pending || (mayRefetch && (isStale || !keys.has(kid)))) {
    await refresh();
  }

  return keys.get(kid);
};

/**
 * Checks a bearer token of mobile-api calling ecampus. Returns false for anything but a valid service token.
 */
export const verifyMobileApiServiceToken = async (token: string) => {
  try {
    const decoded = JWT.decode(token, { complete: true });
    const kid = decoded?.header.kid;

    if (!kid || decoded.header.alg !== 'ES256') {
      return false;
    }

    const key = await getKey(kid);

    if (!key) {
      return false;
    }

    const payload = JWT.verify(token, key, {
      algorithms: ['ES256'],
      issuer: MOBILE_API_ISSUER,
      audience: BFF_ISSUER,
      subject: MOBILE_API_ISSUER,
      clockTolerance: CLOCK_TOLERANCE_SECONDS,
    }) as JwtPayload;

    return typeof payload.exp === 'number' && payload.token_use === 'service';
  } catch (error) {
    console.error('mobile-api service token rejected:', error instanceof Error ? error.message : error);
    return false;
  }
};
