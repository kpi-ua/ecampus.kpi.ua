import { type NextRequest } from 'next/server';
import * as oauth from 'oauth4webapi';
import * as client from 'openid-client';

import { KPIID_CALLBACK_PATH } from '@/proxy/contants';
import { KPIIDAccountSlim } from '@/types/models/kpi-id-account';

// KPI ID OpenID Connect client: the site starts the sign-in (state, nonce and the PKCE verifier stay in an httpOnly
// cookie) and redeems the code with the client secret (client_secret_post). See https://auth.kpi.ua/uk/integration.

export const KPIID_URL = process.env.KPI_ID_URL!;

export const KPIID_ACCOUNTS_COOKIE_NAME = 'kpi-id-accounts';
export const KPIID_TRANSACTION_COOKIE_NAME = 'kpi-id-transaction';

// The authorization code lives 5 minutes; this leaves the user time to sign in on KPI ID.
export const KPIID_COOKIE_MAX_AGE_SECONDS = 15 * 60;

const SCOPE = 'openid student_ids employee_ids';

/**
 * Values one sign-in is bound to, kept between the authorization request and the callback.
 */
export interface KPIIDTransaction {
  state: string;
  nonce: string;
  codeVerifier: string;
  // Sent with the authorization request and again with the code, so the callback must not rebuild it.
  redirectUri: string;
  // Set when the user picked one of several accounts: the session starts with it active, without asking again.
  username?: string;
}

// The origin the browser sees, which may differ from the one the server listens on behind a proxy.
const getPublicOrigin = (request: NextRequest) => {
  const host = request.headers.get('x-forwarded-host')?.split(',')[0].trim() || request.nextUrl.host;
  const protocol =
    request.headers.get('x-forwarded-proto')?.split(',')[0].trim() || request.nextUrl.protocol.slice(0, -1);

  return `${protocol}://${host}`;
};

export const createKPIIDTransaction = (request: NextRequest, username?: string): KPIIDTransaction => ({
  state: client.randomState(),
  nonce: client.randomNonce(),
  codeVerifier: client.randomPKCECodeVerifier(),
  redirectUri: new URL(KPIID_CALLBACK_PATH, getPublicOrigin(request)).href,
  username,
});

export const serializeKPIIDTransaction = (transaction: KPIIDTransaction) => JSON.stringify(transaction);

export const parseKPIIDTransaction = (value: string | undefined): KPIIDTransaction | null => {
  if (!value) {
    return null;
  }

  try {
    const { state, nonce, codeVerifier, redirectUri, username } = JSON.parse(value);
    const isValid = [state, nonce, codeVerifier, redirectUri].every((item) => typeof item === 'string' && item);

    if (!isValid) {
      return null;
    }

    return { state, nonce, codeVerifier, redirectUri, username: typeof username === 'string' ? username : undefined };
  } catch {
    return null;
  }
};

// The discovery document names the endpoints and changes rarely: fetched once per process, again after a failure.
let configuration: Promise<client.Configuration> | undefined;

const getConfiguration = () => {
  configuration ??= client
    .discovery(
      new URL(KPIID_URL),
      process.env.KPI_ID_APP_ID!,
      undefined,
      client.ClientSecretPost(process.env.KPI_ID_APP_SECRET!),
    )
    .then((result) => {
      // The identity token is checked against the keys of KPI ID too, not only taken on trust from the token endpoint.
      client.enableNonRepudiationChecks(result);
      return result;
    })
    .catch((error) => {
      configuration = undefined;
      throw error;
    });

  return configuration;
};

export async function getKPIIDAuthorizationUrl({ state, nonce, codeVerifier, redirectUri }: KPIIDTransaction) {
  return client.buildAuthorizationUrl(await getConfiguration(), {
    redirect_uri: redirectUri,
    scope: SCOPE,
    state,
    nonce,
    code_challenge: await client.calculatePKCECodeChallenge(codeVerifier),
    code_challenge_method: 'S256',
  });
}

/**
 * Checks what KPI ID brought the browser back with against the sign-in it started: the issuer (RFC 9207), the state
 * and an OAuth error. Returns the parameters to read the code from.
 *
 * @throws {oauth.AuthorizationResponseError} KPI ID answered this sign-in with an error.
 * @throws {oauth.OperationProcessingError} The response does not belong to this sign-in (issuer or state).
 */
export async function validateKPIIDCallback(parameters: URLSearchParams, { state }: KPIIDTransaction) {
  const configuration = await getConfiguration();

  return oauth.validateAuthResponse(configuration.serverMetadata(), configuration.clientMetadata(), parameters, state);
}

export interface KPIIDIdentity {
  // The KPI ID subject: the person, whichever Campus accounts they have.
  subject: string;
  studentIds: string[];
  employeeIds: string[];
}

// A claim with several values is a JSON array, with one value it may be a bare string or number.
const readIds = (value: unknown) =>
  (Array.isArray(value) ? value : value === undefined || value === null ? [] : [value])
    .filter((item) => typeof item === 'string' || typeof item === 'number')
    .map(String)
    .filter(Boolean);

/**
 * Redeems the authorization code of a callback that passed `validateKPIIDCallback` and reads the person from the
 * identity token, checked for its signature, issuer, audience, lifetime and the nonce of this sign-in.
 *
 * @throws {client.ResponseBodyError} KPI ID refused the code.
 * @throws {oauth.OperationProcessingError} The token response or the identity token is invalid.
 */
export async function redeemKPIIDCode(
  parameters: URLSearchParams,
  { state, nonce, codeVerifier, redirectUri }: KPIIDTransaction,
): Promise<KPIIDIdentity> {
  // The redirect URI sent with the code must be the one of the authorization request, which a server behind a
  // proxy does not see as its own URL.
  const currentUrl = new URL(redirectUri);

  parameters.forEach((value, key) => currentUrl.searchParams.append(key, value));

  const tokens = await client.authorizationCodeGrant(await getConfiguration(), currentUrl, {
    pkceCodeVerifier: codeVerifier,
    expectedState: state,
    expectedNonce: nonce,
    idTokenExpected: true,
  });
  const claims = tokens.claims();

  if (!claims) {
    throw new Error('KPI ID returned no identity token.');
  }

  return {
    subject: claims.sub,
    studentIds: readIds(claims.student_ids),
    employeeIds: readIds(claims.employee_ids),
  };
}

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
