'use server';

import { revalidatePath } from 'next/cache';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { campusFetch } from '@/lib/client';
import { USER_PROFILE_CACHE_TAG } from '@/lib/constants/common';
import { checkPassword, CoreAuthError, getAccount } from '@/lib/session/core-auth';
import {
  endCurrentSession,
  getClientAddress,
  getRequestClient,
  getSession,
  isOnBehalfSession,
  revokeAccountSessions,
  setLegacySessionCookie,
  startSession,
  toSessionAccount,
} from '@/lib/session/session';
import { updateSessionAccounts } from '@/lib/session/store';
import { PasswordResetConfirmationResult } from '@/types/models/link-confirmation';
import { User } from '@/types/models/user';

export type LoginResult = 'success' | 'invalid-credentials' | 'locked-out';

export async function loginWithCredentials(username: string, password: string): Promise<LoginResult> {
  const clientAddress = getClientAddress(await headers());

  try {
    // `admin:user` signs an administrator in on behalf of the user; the Campus API decides who may.
    const { account, actor } = await checkPassword(username, password, clientAddress);

    if (!account.active) {
      return 'invalid-credentials';
    }

    await startSession(
      {
        accounts: [toSessionAccount(account)],
        activeAccountId: account.id,
        actor: actor ? toSessionAccount(actor) : undefined,
        method: actor ? 'behalf' : 'password',
        client: await getRequestClient(),
      },
      account.sessionId,
    );

    return 'success';
  } catch (error) {
    if (error instanceof CoreAuthError) {
      if (error.code === 'locked_out') {
        return 'locked-out';
      }

      if (error.code === 'invalid_credentials' || error.code === 'invalid_request') {
        return 'invalid-credentials';
      }
    }

    throw error;
  }
}

/**
 * Ends the session of this browser only; the user's other sessions stay.
 */
export async function logout() {
  await endCurrentSession();

  redirect('/');
}

export interface SessionAccountsInfo {
  accounts: { id: number; username: string; fullName: string; roles: User['roles'] }[];
  activeAccountId: number;
  onBehalf: boolean;
}

export async function getSessionAccounts(): Promise<SessionAccountsInfo | null> {
  const session = await getSession();

  if (!session) {
    return null;
  }

  return {
    accounts: session.accounts.map(({ id, username, fullName, roles }) => ({ id, username, fullName, roles })),
    activeAccountId: session.activeAccountId,
    onBehalf: isOnBehalfSession(session),
  };
}

/**
 * Makes another account of the person active without a new sign-in, with its rights read again.
 */
export async function switchAccount(accountId: number) {
  const session = await getSession();

  if (!session || isOnBehalfSession(session) || !session.accounts.some((account) => account.id === accountId)) {
    throw new Error('The account is not part of this session.');
  }

  const account = await getAccount(accountId);

  if (!account?.active) {
    throw new Error('The account is not available.');
  }

  const accounts = session.accounts.map((item) => (item.id === account.id ? toSessionAccount(account) : item));

  await updateSessionAccounts(session, accounts, account.id);
  setLegacySessionCookie(await cookies(), account.sessionId);

  revalidatePath('/', 'layout');
  redirect('/');
}

/**
 * Ends every session of the person's accounts, on the web and in the apps, this one included.
 */
export async function endAllSessions() {
  const session = await getSession();

  if (!session || isOnBehalfSession(session)) {
    throw new Error('Not allowed in this session.');
  }

  await revokeAccountSessions(
    session.accounts.map((account) => account.id),
    'user',
  );
  await endCurrentSession();

  redirect('/');
}

export async function resetPassword(username: string, recaptchaToken: string) {
  try {
    const payload = {
      Captcha: recaptchaToken,
      UserIdentifier: username,
    };

    const response = await campusFetch('account/recovery', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    // 404 (no such user) and 409 (no email on the account) end like a sent link, so the form does not tell
    // which logins exist.
    if (!response.ok && response.status !== 404 && response.status !== 409) {
      throw new Error(`${response.status} Error`);
    }

    return null;
  } catch (error) {
    throw new Error('Bad request');
  }
}

// A new password ends every session of the account. The Campus API names the account in `accountId` of its answer;
// an answer without it (a Campus API before KBX-1789) leaves the sessions to their lifetime.
const revokeRecoveredAccountSessions = async (response: Response) => {
  try {
    const body = await response.json();

    if (Number.isInteger(body?.accountId)) {
      await revokeAccountSessions([body.accountId], 'password');
    }
  } catch (error) {
    console.error('Sessions were not ended after a password reset:', error);
  }
};

export async function confirmPasswordReset(key: string): Promise<PasswordResetConfirmationResult> {
  const response = await campusFetch('account/recovery/verify', {
    method: 'POST',
    body: JSON.stringify({ key }),
  });

  if (response.ok) {
    await revokeRecoveredAccountSessions(response);
    return 'success';
  }

  if (response.status === 410) {
    return 'expired';
  }

  throw new Error(`${response.status} Error`);
}

export async function getUserDetails() {
  const userResponse = await campusFetch<User>('profile', {
    next: { tags: [USER_PROFILE_CACHE_TAG] },
  });

  if (!userResponse.ok) {
    return null;
  }

  return userResponse.json();
}
