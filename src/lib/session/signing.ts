import 'server-only';
import JWT from 'jsonwebtoken';
import { createHash, createPrivateKey, createPublicKey, JsonWebKey, KeyObject, randomUUID } from 'node:crypto';

import { SessionAccount } from '@/types/models/session';

import { BFF_ISSUER, BFF_TOKEN_LIFETIME_SECONDS, BFF_TOKEN_REUSE_MARGIN_SECONDS, CORE_API_AUDIENCE } from './constants';

// ES256 tokens for core-api and mobile-api (KBX-1789): user tokens act for the active account of a session, service
// tokens for ecampus itself. The verifiers read the public keys from GET /.well-known/jwks.json.

export interface PublicJwk {
  kty: 'EC';
  crv: 'P-256';
  x: string;
  y: string;
  kid: string;
  alg: 'ES256';
  use: 'sig';
}

// Environment values often carry a PEM on one line with escaped line breaks.
const readPem = (value: string) => value.replace(/\\n/g, '\n');

// RFC 7638: SHA-256 over the required members of the key, in lexicographic order, without white space.
export const getJwkThumbprint = ({ crv, kty, x, y }: JsonWebKey) =>
  createHash('sha256').update(JSON.stringify({ crv, kty, x, y })).digest('base64url');

export const toPublicJwk = (key: KeyObject): PublicJwk => {
  const jwk = key.export({ format: 'jwk' });

  if (jwk.kty !== 'EC' || jwk.crv !== 'P-256' || !jwk.x || !jwk.y) {
    throw new Error('The BFF signing key must be an ECDSA P-256 key.');
  }

  return { kty: 'EC', crv: 'P-256', x: jwk.x, y: jwk.y, kid: getJwkThumbprint(jwk), alg: 'ES256', use: 'sig' };
};

interface SigningKey {
  privateKey: KeyObject;
  kid: string;
  jwks: PublicJwk[];
}

let signingKey: SigningKey | undefined;

const getSigningKey = (): SigningKey => {
  if (signingKey) {
    return signingKey;
  }

  const pem = process.env.BFF_SIGNING_KEY;

  if (!pem) {
    throw new Error('BFF_SIGNING_KEY is not configured.');
  }

  const privateKey = createPrivateKey(readPem(pem));
  const current = toPublicJwk(createPublicKey(privateKey));
  // The key that signed before a rotation stays published until the tokens it signed have expired.
  const previousPem = process.env.BFF_PREVIOUS_PUBLIC_KEY;
  const previous = previousPem ? [toPublicJwk(createPublicKey(readPem(previousPem)))] : [];

  signingKey = { privateKey, kid: current.kid, jwks: [current, ...previous.filter((key) => key.kid !== current.kid)] };

  return signingKey;
};

export const getJwks = () => ({ keys: getSigningKey().jwks });

const tokens = new Map<string, { token: string; expiresAt: number }>();

// A token is signed again only when the cached one is close to its expiry.
const reuseOrSign = (cacheKey: string, sign: () => string) => {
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

const sign = (payload: object, audience: string, subject: string) => {
  const { privateKey, kid } = getSigningKey();

  return JWT.sign(payload, privateKey, {
    algorithm: 'ES256',
    keyid: kid,
    issuer: BFF_ISSUER,
    audience,
    subject,
    expiresIn: BFF_TOKEN_LIFETIME_SECONDS,
    notBefore: 0,
    jwtid: randomUUID(),
  });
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
 * A token for ecampus itself: core-api accepts it on internal/auth/* only, mobile-api on its revocation endpoint.
 */
export const getServiceToken = (audience: string) =>
  reuseOrSign(`service:${audience}`, () => sign({ token_use: 'service' }, audience, BFF_ISSUER));
