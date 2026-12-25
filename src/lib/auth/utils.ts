import 'server-only';
import type { DBAdapter } from 'better-auth';

import { SID_COOKIE_NAME } from '@/lib/constants/common';
import { SESSION_ABSOLUTE_SECONDS } from '@/lib/session/constants';
import { SessionAccount } from '@/types/models/session';

const ROOT_COOKIE_DOMAIN = process.env.ROOT_COOKIE_DOMAIN;

/**
 * The address of the user as the load balancer reports it, for the lockout and the session records of the Campus API.
 * The load balancer appends the address it sees to X-Forwarded-For; the entries before it come from the client.
 */
export const getClientAddress = (requestHeaders: Headers | undefined) =>
  requestHeaders?.get('x-forwarded-for')?.split(',').at(-1)?.trim() || requestHeaders?.get('x-real-ip') || '';

export const toSessionAccount = ({ id, username, fullName, roles, modules }: SessionAccount): SessionAccount => ({
  id,
  username,
  fullName,
  roles: roles ?? [],
  modules: modules ?? [],
});

/**
 * Removes the user, account and session rows a sign-in leaves in Better Auth's per-process memory database. Without
 * a database the session lives in the cookie alone; the rows would only pile up until the process restarts.
 */
export const forgetSignIn = async (adapter: DBAdapter, userId: string) => {
  await adapter.deleteMany({ model: 'session', where: [{ field: 'userId', value: userId }] });
  await adapter.deleteMany({ model: 'account', where: [{ field: 'userId', value: userId }] });
  await adapter.deleteMany({ model: 'user', where: [{ field: 'id', value: userId }] });
};

interface CookieSetter {
  setCookie: (
    name: string,
    value: string,
    options?: { domain?: string; httpOnly?: boolean; maxAge?: number; path?: string; secure?: boolean },
  ) => unknown;
}

/**
 * Sets the SID cookie the old campus (campus.kpi.ua) trades for a token of its own.
 */
export const setLegacySessionCookie = (
  ctx: CookieSetter,
  legacySessionId: string | undefined,
  maxAge = SESSION_ABSOLUTE_SECONDS,
) => {
  if (legacySessionId) {
    ctx.setCookie(SID_COOKIE_NAME, legacySessionId, {
      domain: ROOT_COOKIE_DOMAIN,
      httpOnly: true,
      maxAge,
      path: '/',
      secure: process.env.NODE_ENV === 'production',
    });
  }
};
