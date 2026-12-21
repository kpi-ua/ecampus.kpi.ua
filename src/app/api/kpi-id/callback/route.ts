import { getLocale } from 'next-intl/server';
import { cookies, headers } from 'next/headers';
import { type NextRequest } from 'next/server';
import * as oauth from 'oauth4webapi';
import * as client from 'openid-client';

import { redirect } from '@/i18n/routing';
import {
  KPIID_TRANSACTION_COOKIE_NAME,
  parseKPIIDTransaction,
  redeemKPIIDCode,
  validateKPIIDCallback,
} from '@/lib/kpi-id';
import { CoreAuthError, getKPIIDAccounts } from '@/lib/session/core-auth';
import { getClientAddress, getRequestClient, startSession, toSessionAccount } from '@/lib/session/session';
import { KPIID_CALLBACK_PATH, KPIID_FAILED_PATH } from '@/proxy/contants';
import { KPIIDFailure } from '@/types/models/kpi-id-failure';

// The browser lands here straight from KPI ID (the redirect URI), so every failure goes to a page, never a raw JSON
// error. The code is a one-time credential: it is never logged nor put into a redirect URL.
const fail = ({ reason, status }: KPIIDFailure, locale: string, details?: unknown) => {
  console.error('KPI ID login failed:', { reason, status, details });

  const query = status === undefined ? { reason } : { reason, status };

  redirect({ href: { pathname: KPIID_FAILED_PATH, query }, locale });
};

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const locale = await getLocale();
  const resolvedCookies = await cookies();
  const transaction = parseKPIIDTransaction(resolvedCookies.get(KPIID_TRANSACTION_COOKIE_NAME)?.value);
  const deleteTransaction = () =>
    resolvedCookies.delete({ name: KPIID_TRANSACTION_COOKIE_NAME, path: KPIID_CALLBACK_PATH });

  // No sign-in was started in this browser, or it was started longer ago than the cookie lives.
  if (!transaction) {
    fail({ reason: 'session-expired' }, locale);
    return;
  }

  try {
    await validateKPIIDCallback(searchParams, transaction);
  } catch (error) {
    if (error instanceof oauth.AuthorizationResponseError) {
      deleteTransaction();
      fail({ reason: error.error === 'access_denied' ? 'access-denied' : 'kpi-id-error' }, locale, error.error);
      return;
    }

    // Checked first: the code is single-use, so a foreign one must not be spent. The cookie stays: a forged callback
    // must not cancel this browser's own sign-in. Only the message is logged, the error carries the code.
    if (error instanceof oauth.OperationProcessingError || error instanceof oauth.UnsupportedOperationError) {
      fail({ reason: 'invalid-response' }, locale, error.message);
      return;
    }

    // The discovery document could not be fetched.
    fail({ reason: 'network' }, locale, error);
    return;
  }

  // One transaction per sign-in.
  deleteTransaction();

  if (!searchParams.get('code')) {
    fail({ reason: 'missing-code' }, locale);
    return;
  }

  let identity: Awaited<ReturnType<typeof redeemKPIIDCode>>;

  try {
    identity = await redeemKPIIDCode(searchParams, transaction);
  } catch (error) {
    // Only the OAuth error code and the message are logged: the response may carry the tokens.
    if (error instanceof client.ResponseBodyError) {
      fail({ reason: 'kpi-id-error' }, locale, error.error);
      return;
    }

    if (error instanceof oauth.OperationProcessingError || error instanceof oauth.UnsupportedOperationError) {
      fail({ reason: 'invalid-response' }, locale, error.message);
      return;
    }

    fail({ reason: 'network' }, locale, error instanceof Error ? error.message : error);
    return;
  }

  let accounts: Awaited<ReturnType<typeof getKPIIDAccounts>>;

  try {
    accounts = (
      await getKPIIDAccounts({
        studentIds: identity.studentIds,
        employeeIds: identity.employeeIds,
        recordSession: true,
        clientAddress: getClientAddress(await headers()),
      })
    ).filter((account) => account.active);
  } catch (error) {
    if (error instanceof CoreAuthError) {
      fail({ reason: 'api', status: error.status }, locale);
      return;
    }

    fail({ reason: 'network' }, locale, error instanceof Error ? error.message : error);
    return;
  }

  if (!accounts.length) {
    fail({ reason: 'no-accounts' }, locale, { subject: identity.subject });
    return;
  }

  // One session for the person with all their accounts; the header switches between them.
  const active = accounts.find((account) => account.username === transaction.username) ?? accounts[0];

  try {
    await startSession(
      {
        accounts: accounts.map(toSessionAccount),
        activeAccountId: active.id,
        method: 'kpi-id',
        person: identity.subject,
        client: await getRequestClient(),
      },
      active.sessionId,
    );
  } catch (error) {
    fail({ reason: 'network' }, locale, error instanceof Error ? error.message : error);
    return;
  }

  redirect({ href: '/', locale });
}
