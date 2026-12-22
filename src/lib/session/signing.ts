import 'server-only';
import { calculateJwkThumbprint, exportJWK, JWK, JWTPayload, SignJWT } from 'jose';
import { createPrivateKey, createPublicKey, KeyObject, randomUUID } from 'node:crypto';

import { SessionAccount } from '@/types/models/session';

import { BFF_ISSUER, BFF_TOKEN_LIFETIME_SECONDS, BFF_TOKEN_REUSE_MARGIN_SECONDS, CORE_API_AUDIENCE } from './constants';

// ES256 tokens for core-api (KBX-1789): user tokens act for the active account of a session, service
// tokens for ecampus itself. The verifiers read the public keys from GET /.well-known/jwks.json.

// Environment values often carry a PEM on one line with escaped line breaks.
const readPem = (value: string) => value.replace(/\\n/g, '\n');

const toPublicJwk = async (key: KeyObject): Promise<JWK> => {
  const jwk = await exportJWK(key);

  if (jwk.crv !== 'P-256') {
    throw new Error('The BFF signing key must be an ECDSA P-256 key.');
  }

  return { ...jwk, kid: await calculateJwkThumbprint(jwk), alg: 'ES256', use: 'sig' };
};

interface SigningKey {
  privateKey: KeyObject;
  kid: string;
  jwks: JWK[];
}

const readSigningKey = async (): Promise<SigningKey> => {
  const pem = process.env.BFF_SIGNING_KEY;

  if (!pem) {
    throw new Error('BFF_SIGNING_KEY is not configured.');
  }

  const privateKey = createPrivateKey(readPem(pem));
  const current = await toPublicJwk(createPublicKey(privateKey));
  // The key that signed before a rotation stays published until the tokens it signed have expired.
  const previousPem = process.env.BFF_PREVIOUS_PUBLIC_KEY;
  const previous = previousPem ? [await toPublicJwk(createPublicKey(readPem(previousPem)))] : [];

  return {
    privateKey,
    kid: current.kid!,
    jwks: [current, ...previous.filter((key) => key.kid !== current.kid)],
  };
};

let signingKey: Promise<SigningKey> | undefined;

const getSigningKey = () => (signingKey ??= readSigningKey());

export const getJwks = async () => ({ keys: (await getSigningKey()).jwks });

const tokens = new Map<string, { token: Promise<string>; expiresAt: number }>();

// A token is signed again only when the cached one is close to its expiry. The promise is cached, not the token:
// Next.js merges the equal requests of a page only when they carry the same token, parallel ones included.
const reuseOrSign = (cacheKey: string, sign: () => Promise<string>) => {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const cached = tokens.get(cacheKey);

  if (cached && cached.expiresAt - BFF_TOKEN_REUSE_MARGIN_SECONDS > nowSeconds) {
    return cached.token;
  }

  if (tokens.size > 10_000) {
    for (const [key, { expiresAt }] of tokens) {
      if (expiresAt <= nowSeconds) {
        tokens.delete(key);
      }
    }
  }

  const token = sign();
  tokens.set(cacheKey, { token, expiresAt: nowSeconds + BFF_TOKEN_LIFETIME_SECONDS });

  return token;
};

const sign = async (payload: JWTPayload, audience: string, subject: string) => {
  const { privateKey, kid } = await getSigningKey();
  const issuedAt = Math.floor(Date.now() / 1000);

  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'ES256', typ: 'JWT', kid })
    .setIssuer(BFF_ISSUER)
    .setAudience(audience)
    .setSubject(subject)
    .setIssuedAt(issuedAt)
    .setNotBefore(issuedAt)
    .setExpirationTime(issuedAt + BFF_TOKEN_LIFETIME_SECONDS)
    .setJti(randomUUID())
    .sign(privateKey);
};

interface UserTokenSubject {
  publicId: string;
  account: SessionAccount;
  actor?: SessionAccount;
}

/**
 * A token for core-api that acts for the account; `sid` is the public session id, for logs only.
 */
export const getUserToken = ({ publicId, account, actor }: UserTokenSubject) =>
  reuseOrSign(`user:${publicId}:${account.id}`, () =>
    sign(
      {
        token_use: 'user',
        id: String(account.id),
        sid: publicId,
        ...(actor && { act: { id: String(actor.id), sub: actor.username } }),
      },
      CORE_API_AUDIENCE,
      account.username,
    ),
  );

/**
 * A token for ecampus itself: core-api accepts it on internal/auth/* only.
 */
export const getServiceToken = (audience: string) =>
  reuseOrSign(`service:${audience}`, () => sign({ token_use: 'service' }, audience, BFF_ISSUER));
