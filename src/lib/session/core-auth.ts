import 'server-only';
import { CampusAccount } from '@/types/models/session';

import { CORE_API_AUDIENCE } from './constants';
import { getServiceToken } from './signing';

// The internal auth endpoints of the Campus API (KBX-1789). They take a service token of ecampus, never a user token.

const TIMEOUT_MILLISECONDS = 10_000;

const internalAuthFetch = (path: string, init: RequestInit = {}) =>
  fetch(new URL(`internal/auth/${path}`, process.env.CAMPUS_API_BASE_PATH).href, {
    ...init,
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MILLISECONDS),
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getServiceToken(CORE_API_AUDIENCE)}`,
      ...init.headers,
    },
  });

const readErrorCode = async (response: Response) => {
  try {
    const body = await response.json();

    return typeof body?.code === 'string' ? (body.code as string) : undefined;
  } catch {
    return undefined;
  }
};

export class CoreAuthError extends Error {
  constructor(
    readonly status: number,
    readonly code?: string,
  ) {
    super(`Campus API internal auth answered ${status}${code ? ` (${code})` : ''}.`);
  }
}

interface KPIIDAccountsRequest {
  studentIds: string[];
  employeeIds: string[];
  // Set on sign-in, so the Campus API records the session start; not set on a refresh.
  recordSession?: boolean;
  clientAddress?: string;
}

/**
 * The Campus accounts of a KPI ID person; empty when they have none.
 *
 * @throws {CoreAuthError} The Campus API refused the request.
 */
export const getKPIIDAccounts = async (request: KPIIDAccountsRequest): Promise<CampusAccount[]> => {
  const response = await internalAuthFetch('accounts', { method: 'POST', body: JSON.stringify(request) });

  if (!response.ok) {
    throw new CoreAuthError(response.status, await readErrorCode(response));
  }

  return response.json();
};

export interface PasswordCheck {
  account: CampusAccount;
  // The administrator who signs in on behalf of `account` (username `admin:user`).
  actor: CampusAccount | null;
}

/**
 * Checks a username and password with the lockout of the Campus API.
 *
 * @throws {CoreAuthError} Codes `invalid_request`, `invalid_credentials` and `locked_out`, or another failure.
 */
export const checkPassword = async (username: string, password: string, clientAddress: string) => {
  const response = await internalAuthFetch('password', {
    method: 'POST',
    body: JSON.stringify({ username, password, clientAddress }),
  });

  if (!response.ok) {
    throw new CoreAuthError(response.status, await readErrorCode(response));
  }

  return (await response.json()) as PasswordCheck;
};

/**
 * The current state of an account; null when it does not exist.
 *
 * @throws {CoreAuthError} The Campus API refused the request.
 */
export const getAccount = async (id: number): Promise<CampusAccount | null> => {
  // The id becomes part of a URL sent with the service token: a server action argument is not typed at run time.
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new CoreAuthError(400, 'invalid_request');
  }

  const response = await internalAuthFetch(`accounts/${encodeURIComponent(id.toString())}`);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new CoreAuthError(response.status, await readErrorCode(response));
  }

  return response.json();
};
