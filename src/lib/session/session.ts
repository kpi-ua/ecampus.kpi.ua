import 'server-only';
import { cookies, headers } from 'next/headers';
import { cache } from 'react';

import { LEGACY_TOKEN_COOKIE_NAME, SID_COOKIE_NAME } from '@/lib/constants/common';
import { RevocationReason, Session, SessionAccount } from '@/types/models/session';

import { ACCOUNT_DISABLED_CODE, SESSION_COOKIE_NAME, SESSION_COOKIE_SECURE } from './constants';
import { revokeMobileApiSessions } from './mobile-api';
import { getUserToken } from './signing';
import { createSession, deleteSession, deleteSessionsOfAccounts, findSession, NewSession } from './store';

const MAIN_COOKIE_DOMAIN = process.env.MAIN_COOKIE_DOMAIN;
const ROOT_COOKIE_DOMAIN = process.env.ROOT_COOKIE_DOMAIN;

type CookieStore = Awaited<ReturnType<typeof cookies>>;

/**
 * The address of the user as the load balancer reports it, for the lockout and the session records of the Campus API.
 */
export const getClientAddress = (requestHeaders: Headers) =>
  requestHeaders.get('x-forwarded-for')?.split(',')[0].trim() || requestHeaders.get('x-real-ip') || '';

export const getActiveAccount = (session: Session) =>
  session.accounts.find((account) => account.id === session.activeAccountId) ?? session.accounts[0];

export const isOnBehalfSession = (session: Session) => !!session.actor;

/**
 * The token that acts for the active account of the session at the Campus API.
 */
export const getSessionUserToken = (session: Session) =>
  getUserToken({ publicId: session.publicId, account: getActiveAccount(session), actor: session.actor });

/**
 * The session of the current request, read once per request.
 */
export const getSession = cache(async (): Promise<Session | null> => {
  const secret = (await cookies()).get(SESSION_COOKIE_NAME)?.value;

  return secret ? findSession(secret) : null;
});

export const getUserModules = async () => {
  const session = await getSession();

  return session ? getActiveAccount(session).modules : [];
};

/**
 * Sets the SID cookie the old campus (campus.kpi.ua) trades for a token of its own.
 */
export const setLegacySessionCookie = (cookieStore: CookieStore, legacySessionId: string | undefined) => {
  if (legacySessionId) {
    cookieStore.set(SID_COOKIE_NAME, legacySessionId, { domain: ROOT_COOKIE_DOMAIN, httpOnly: true });
  }
};

const clearSessionCookies = (cookieStore: CookieStore) => {
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete({ domain: ROOT_COOKIE_DOMAIN, name: SID_COOKIE_NAME });
  cookieStore.delete({ domain: MAIN_COOKIE_DOMAIN, name: LEGACY_TOKEN_COOKIE_NAME });
};

/**
 * Starts a session and sets its cookie. Only for a Server Action or a Route Handler, which may set cookies.
 */
export const startSession = async (data: NewSession, legacySessionId: string | undefined) => {
  const cookieStore = await cookies();
  const previous = await getSession();

  // A sign-in over a live session replaces it instead of leaving it behind.
  if (previous) {
    await deleteSession(previous);
  }

  const { secret } = await createSession(data);

  clearSessionCookies(cookieStore);
  // No Expires: the cookie ends with the browser, the session in the store ends after its idle or absolute lifetime.
  cookieStore.set(SESSION_COOKIE_NAME, secret, {
    httpOnly: true,
    secure: SESSION_COOKIE_SECURE,
    sameSite: 'lax',
    path: '/',
  });
  setLegacySessionCookie(cookieStore, legacySessionId);
};

/**
 * Ends the session of this browser only.
 */
export const endCurrentSession = async () => {
  const session = await getSession();

  if (session) {
    await deleteSession(session);
  }

  const cookieStore = await cookies();

  try {
    clearSessionCookies(cookieStore);
  } catch {
    // A Server Component cannot change cookies; the proxy removes a cookie whose session is gone.
  }
};

/**
 * Ends the sessions of the accounts here and in mobile-api, except the session `keep` of this browser.
 */
export const revokeAccountSessions = async (accountIds: number[], reason: RevocationReason, keep?: Session) => {
  await deleteSessionsOfAccounts(accountIds, keep?.hash);
  await revokeMobileApiSessions(accountIds, reason);
};

/**
 * Whether a 401 of the Campus API says that the account of the token is missing or blocked.
 */
export const isAccountDisabledResponse = async (response: Response) => {
  if (response.status !== 401) {
    return false;
  }

  try {
    const body = await response.clone().json();

    return body?.code === ACCOUNT_DISABLED_CODE;
  } catch {
    return false;
  }
};

export const getRequestClient = async () => {
  const requestHeaders = await headers();

  return {
    address: getClientAddress(requestHeaders) || undefined,
    userAgent: requestHeaders.get('user-agent') ?? undefined,
  };
};

export const toSessionAccount = ({ id, username, fullName, roles, modules }: SessionAccount): SessionAccount => ({
  id,
  username,
  fullName,
  roles: roles ?? [],
  modules: modules ?? [],
});
