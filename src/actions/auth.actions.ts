'use server';

import { isAPIError } from 'better-auth/api';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { auth } from '@/lib/auth/better-auth';
import { campusFetch } from '@/lib/client';
import { USER_PROFILE_CACHE_TAG } from '@/lib/constants/common';
import { endCurrentSession, getActiveAccount, getSession, refreshLegacySession } from '@/lib/session/session';
import { PasswordResetConfirmationResult } from '@/types/models/link-confirmation';
import { User } from '@/types/models/user';

/**
 * Returns the error code of a refused sign-in, null after a successful one: in production Next.js hides from the client
 * what a Server Action throws.
 */
export async function loginWithCredentials(username: string, password: string): Promise<string | null> {
  try {
    await auth.api.signInCampusPassword({ body: { username, password }, headers: await headers() });

    return null;
  } catch (error) {
    if (isAPIError(error) && error.body?.code) {
      return error.body.code;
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

export async function confirmPasswordReset(key: string): Promise<PasswordResetConfirmationResult> {
  const response = await campusFetch<{ accountId: number }>('account/recovery/verify', {
    method: 'POST',
    body: JSON.stringify({ key }),
  });

  if (response.ok) {
    // The user may be signed in, through KPI ID for instance. A key of another account must not give this browser a new
    // SID: whoever holds a copy of the session could then renew the SID that a password change has ended.
    // The password has already been reset, so a failure here must not report the reset as failed: a retry would
    // only find the link spent.
    try {
      const { accountId } = await response.json();
      const session = await getSession();

      if (session && getActiveAccount(session).id === accountId) {
        await refreshLegacySession(session);
      }
    } catch (error) {
      console.error('Error renewing the old campus session after a password reset:', error);
    }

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
