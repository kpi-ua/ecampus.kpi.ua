'use server';

import { isAPIError } from 'better-auth/api';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { auth } from '@/lib/auth/better-auth';
import { campusFetch } from '@/lib/client';
import { USER_PROFILE_CACHE_TAG } from '@/lib/constants/common';
import { INVALID_CREDENTIALS_CODE, LOCKED_OUT_CODE } from '@/lib/session/constants';
import { endCurrentSession } from '@/lib/session/session';
import { PasswordResetConfirmationResult } from '@/types/models/link-confirmation';
import { User } from '@/types/models/user';

export type LoginResult = 'success' | 'invalid-credentials' | 'locked-out';

export async function loginWithCredentials(username: string, password: string): Promise<LoginResult> {
  try {
    await auth.api.signInCampusPassword({ body: { username, password }, headers: await headers() });

    return 'success';
  } catch (error) {
    if (isAPIError(error)) {
      if (error.body?.code === LOCKED_OUT_CODE) {
        return 'locked-out';
      }

      if (error.body?.code === INVALID_CREDENTIALS_CODE) {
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
  const response = await campusFetch('account/recovery/verify', {
    method: 'POST',
    body: JSON.stringify({ key }),
  });

  if (response.ok) {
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
