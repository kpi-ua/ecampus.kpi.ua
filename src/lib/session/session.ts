import 'server-only';
import { cookies, headers } from 'next/headers';
import { cache } from 'react';

import { auth } from '@/lib/auth/better-auth';
import { setLegacySessionCookie } from '@/lib/auth/utils';
import { SID_COOKIE_NAME } from '@/lib/constants/common';
import { CampusSessionData, Session } from '@/types/models/session';

import { ACCOUNT_DISABLED_CODE } from './constants';
import { getCampusAccount } from './core-auth';
import { readErrorCode } from './error-code';
import { getUserToken } from './signing';

const ROOT_COOKIE_DOMAIN = process.env.ROOT_COOKIE_DOMAIN;

export type AuthSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

/**
 * The Campus session of a Better Auth session; null for one without Campus accounts, which no sign-in leaves.
 */
export const toSession = ({ session, user }: AuthSession): Session | null => {
  const campus = user.campus as CampusSessionData | null | undefined;

  if (!campus?.accounts?.length) {
    return null;
  }

  return { ...campus, publicId: session.id };
};

export const getActiveAccount = (session: Session) =>
  session.accounts.find((account) => account.id === session.activeAccountId) ?? session.accounts[0];

/**
 * The token that acts for the active account of the session at the Campus API.
 */
export const getSessionUserToken = (session: Session) =>
  getUserToken({ publicId: session.publicId, account: getActiveAccount(session), actor: session.actor });

/**
 * The session of the current request, read once per request. The proxy has already refreshed its cookie.
 */
export const getSession = cache(async (): Promise<Session | null> => {
  const authSession = await auth.api.getSession({ headers: await headers() });

  return authSession ? toSession(authSession) : null;
});

export const getUserModules = async () => {
  const session = await getSession();

  return session ? getActiveAccount(session).modules : [];
};

/**
 * Ends the session of this browser only. Without a server-side store, a copy of the cookie stays valid until it
 * expires.
 */
export const endCurrentSession = async () => {
  try {
    await auth.api.signOut({ headers: await headers() });

    const cookieStore = await cookies();

    cookieStore.delete({ domain: ROOT_COOKIE_DOMAIN, name: SID_COOKIE_NAME });
  } catch {
    // A Server Component cannot change cookies; the proxy removes a cookie whose session is gone.
  }
};

/**
 * Gives this browser the current SID of the active account: a password change ends the previous one, and without a new
 * one the old campus would ask a user who is still signed in here to sign in again. Never throws, since the password
 * has already been changed.
 */
export const refreshLegacySession = async () => {
  try {
    const authSession = await auth.api.getSession({ headers: await headers() });
    const session = authSession && toSession(authSession);

    if (!session) {
      return;
    }

    const { sessionId } = await getCampusAccount(getActiveAccount(session).id);
    const cookieStore = await cookies();
    // The SID must not outlive the session it belongs to.
    const secondsLeft = Math.floor((new Date(authSession.session.expiresAt).getTime() - Date.now()) / 1000);

    setLegacySessionCookie(
      { setCookie: (name, value, options) => cookieStore.set(name, value, options) },
      sessionId,
      secondsLeft,
    );
  } catch (error) {
    console.error('Error refreshing the old campus session:', error);
  }
};

/**
 * Whether a 401 of the Campus API says that the account of the token is missing or blocked.
 */
export const isAccountDisabledResponse = async (response: Response) =>
  response.status === 401 && (await readErrorCode(response)) === ACCOUNT_DISABLED_CODE;
