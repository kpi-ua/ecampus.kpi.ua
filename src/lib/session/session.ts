import 'server-only';
import { cookies, headers } from 'next/headers';
import { cache } from 'react';

import { auth } from '@/lib/auth/better-auth';
import { LEGACY_TOKEN_COOKIE_NAME, SID_COOKIE_NAME } from '@/lib/constants/common';
import { CampusSessionData, RevocationReason, Session } from '@/types/models/session';

import { ACCOUNT_DISABLED_CODE } from './constants';
import { revokeMobileApiSessions } from './mobile-api';
import { getUserToken } from './signing';

export { getClientAddress, toSessionAccount } from '@/lib/auth/utils';

const MAIN_COOKIE_DOMAIN = process.env.MAIN_COOKIE_DOMAIN;
const ROOT_COOKIE_DOMAIN = process.env.ROOT_COOKIE_DOMAIN;

type AuthSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

const toSeconds = (date: Date) => Math.floor(new Date(date).getTime() / 1000);

/**
 * The Campus session of a Better Auth session; null for one without Campus accounts, which no sign-in leaves.
 */
export const toSession = ({ session, user }: AuthSession): Session | null => {
  const campus = user.campus as CampusSessionData | null | undefined;

  if (!campus?.accounts?.length) {
    return null;
  }

  return {
    ...campus,
    publicId: session.id,
    createdAt: toSeconds(session.createdAt),
    expiresAt: toSeconds(session.expiresAt),
    client: { address: session.ipAddress ?? undefined, userAgent: session.userAgent ?? undefined },
  };
};

export const getActiveAccount = (session: Session) =>
  session.accounts.find((account) => account.id === session.activeAccountId) ?? session.accounts[0];

export const isOnBehalfSession = (session: Session) => !!session.actor;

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
    cookieStore.delete({ domain: MAIN_COOKIE_DOMAIN, name: LEGACY_TOKEN_COOKIE_NAME });
  } catch {
    // A Server Component cannot change cookies; the proxy removes a cookie whose session is gone.
  }
};

/**
 * Ends the sessions of the accounts in mobile-api. Web sessions live in their cookies only and end with them.
 */
export const revokeAccountSessions = async (accountIds: number[], reason: RevocationReason) => {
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
