import 'server-only';
import { RevocationReason } from '@/types/models/session';

import { MOBILE_API_ISSUER } from './constants';
import { getServiceToken } from './signing';

const TIMEOUT_MILLISECONDS = 5000;

/**
 * Ends the app sessions of the accounts in mobile-api. A failure is logged and never thrown: the user's own action
 * (signing out everywhere, changing the password) must not fail because the other BFF is down.
 */
export const revokeMobileApiSessions = async (accountIds: number[], reason: RevocationReason) => {
  const baseUrl = process.env.MOBILE_API_INTERNAL_URL;

  if (!baseUrl) {
    console.error('mobile-api sessions were not revoked: MOBILE_API_INTERNAL_URL is not configured.');
    return;
  }

  try {
    const response = await fetch(new URL('internal/sessions/revoke', baseUrl).href, {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MILLISECONDS),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getServiceToken(MOBILE_API_ISSUER)}`,
      },
      body: JSON.stringify({ accountIds, reason }),
    });

    if (!response.ok) {
      console.error('mobile-api sessions were not revoked:', { status: response.status, accountIds, reason });
    }
  } catch (error) {
    console.error('mobile-api sessions were not revoked:', { accountIds, reason, error });
  }
};
