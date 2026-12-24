import 'server-only';
import type { BetterAuthPlugin } from 'better-auth';
import { createAuthMiddleware, getOAuthState } from 'better-auth/api';
import { deleteSessionCookie, setSessionCookie } from 'better-auth/cookies';

import {
  isRetryableKPIIDError,
  KPIID_ACCOUNTS_COOKIE_NAME,
  KPIID_COOKIE_MAX_AGE_SECONDS,
  KPIID_RETRY_COOKIE_NAME,
  KPIID_RETRY_PARAM,
} from '@/lib/kpi-id';
import { CoreAuthError, getKPIIDAccounts } from '@/lib/session/core-auth';
import { KPIID_FAILED_PATH, KPIID_LOGIN_PATH, ROOT_PATH } from '@/proxy/contants';
import { CampusSessionData, KPIIDIdentity } from '@/types/models/session';

import { forgetSignIn, getClientAddress, setLegacySessionCookie, toSessionAccount } from './utils';

export const KPIID_PROVIDER_ID = 'kpi-id';

type AuthHookContext = Parameters<Parameters<typeof createAuthMiddleware>[0]>[0];

// The failure page shows `error` when it is one of KPIID_ERROR_CODES, like the codes Better Auth puts there itself.
const fail = (ctx: AuthHookContext, error: string, details?: unknown) => {
  console.error('KPI ID login failed:', { error, details });

  deleteSessionCookie(ctx);

  return ctx.redirect(`${KPIID_FAILED_PATH}?${new URLSearchParams({ error })}`);
};

const getUsername = async () => (await getOAuthState<{ username?: string }>())?.username;

const retry = async (ctx: AuthHookContext, error: string | null) => {
  console.warn('KPI ID login is retried:', { error });

  ctx.setCookie(KPIID_RETRY_COOKIE_NAME, '1', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: KPIID_COOKIE_MAX_AGE_SECONDS,
    path: ROOT_PATH,
  });

  const username = await getUsername();
  const query = new URLSearchParams({ [KPIID_RETRY_PARAM]: '1', ...(username && { username }) });

  return ctx.redirect(`${KPIID_LOGIN_PATH}?${query}`);
};

// Better Auth signs the person in; the Campus accounts, the picker among several and the failure page are ours.
const completeKPIIDSignIn = async (ctx: AuthHookContext) => {
  const signedIn = ctx.context.newSession;
  const isRetry = !!ctx.getCookie(KPIID_RETRY_COOKIE_NAME);

  if (isRetry) {
    ctx.setCookie(KPIID_RETRY_COOKIE_NAME, '', { path: ROOT_PATH, maxAge: 0 });
  }

  // Better Auth has already redirected to the failure page with its own error code.
  if (!signedIn) {
    const location = ctx.context.responseHeaders?.get('location') ?? '';
    const error = new URLSearchParams(location.split('?')[1]).get('error');

    if (!isRetry && isRetryableKPIIDError(error)) {
      throw await retry(ctx, error);
    }

    console.error('KPI ID login failed:', location);
    return;
  }

  await forgetSignIn(ctx.context.adapter, signedIn.user.id);

  const identity = signedIn.user.kpiId as KPIIDIdentity;
  let accounts: Awaited<ReturnType<typeof getKPIIDAccounts>>;

  try {
    accounts = (
      await getKPIIDAccounts({
        studentIds: identity.studentIds,
        employeeIds: identity.employeeIds,
        recordSession: true,
        clientAddress: getClientAddress(ctx.headers),
      })
    ).filter((account) => account.active);
  } catch (error) {
    if (error instanceof CoreAuthError) {
      throw fail(ctx, `api_${error.status}`);
    }

    throw fail(ctx, 'network', error instanceof Error ? error.message : error);
  }

  if (!accounts.length) {
    throw fail(ctx, 'no_accounts', { subject: identity.subject });
  }

  // Client-supplied, but it only picks among the person's own accounts.
  const username = await getUsername();
  const active =
    accounts.length === 1 ? accounts[0] : accounts.find((account) => username && account.username === username);

  if (!active && username) {
    throw fail(ctx, 'username_mismatch');
  }

  if (!active) {
    // Several accounts: the picker starts a new sign-in for the chosen one, which KPI ID answers without asking again.
    deleteSessionCookie(ctx);
    ctx.setCookie(KPIID_ACCOUNTS_COOKIE_NAME, JSON.stringify(accounts.map(({ username }) => ({ username }))), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: KPIID_COOKIE_MAX_AGE_SECONDS,
      path: ROOT_PATH,
    });

    throw ctx.redirect('/login/kpi-id');
  }

  const campus: CampusSessionData = {
    accounts: accounts.map(toSessionAccount),
    activeAccountId: active.id,
  };

  // Written again over the cookie Better Auth has just set, now with the Campus accounts in it and without the KPI ID
  // identity they were found by. The first one is expired: a data cookie that grows past one cookie is written in chunks,
  // and the unchunked one would win.
  deleteSessionCookie(ctx, true);
  await setSessionCookie(ctx, {
    session: signedIn.session,
    user: { ...signedIn.user, kpiId: undefined, campus } as typeof signedIn.user,
  });
  ctx.setCookie(KPIID_ACCOUNTS_COOKIE_NAME, '', { path: ROOT_PATH, maxAge: 0 });
  setLegacySessionCookie(ctx, active.sessionId);
};

/**
 * Completes a KPI ID sign-in: finds the person's Campus accounts, shows the picker among several and sends its own
 * failures to the failure page.
 */
export const kpiIdAccounts = () =>
  ({
    id: 'kpi-id-accounts',
    hooks: {
      after: [
        {
          matcher: (ctx) => ctx.path === '/callback/:id' && ctx.params?.id === KPIID_PROVIDER_ID,
          handler: createAuthMiddleware(completeKPIIDSignIn),
        },
      ],
    },
  }) satisfies BetterAuthPlugin;
