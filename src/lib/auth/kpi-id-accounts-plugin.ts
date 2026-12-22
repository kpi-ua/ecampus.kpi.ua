import 'server-only';
import type { BetterAuthPlugin } from 'better-auth';
import { createAuthMiddleware, getOAuthState } from 'better-auth/api';
import { deleteSessionCookie, setSessionCookie } from 'better-auth/cookies';

import { KPIID_ACCOUNTS_COOKIE_NAME, KPIID_COOKIE_MAX_AGE_SECONDS } from '@/lib/kpi-id';
import { CoreAuthError, getKPIIDAccounts } from '@/lib/session/core-auth';
import { KPIID_FAILED_PATH, ROOT_PATH } from '@/proxy/contants';
import { KPIIDFailure } from '@/types/models/kpi-id-failure';
import { CampusSessionData, KPIIDIdentity } from '@/types/models/session';

import { forgetSignIn, getClientAddress, setLegacySessionCookie, toSessionAccount } from './utils';

export const KPIID_PROVIDER_ID = 'kpi-id';

const BASE_URL = process.env.BETTER_AUTH_URL!;

type AuthHookContext = Parameters<Parameters<typeof createAuthMiddleware>[0]>[0];

// Better Auth reports its own failures as `?error=<code>` on the error URL; the failure page knows these reasons.
const toFailure = (error: string | null): KPIIDFailure => {
  switch (error) {
    case 'access_denied':
      return { reason: 'access-denied' };
    case 'state_mismatch':
    case 'please_restart_the_process':
      return { reason: 'session-expired' };
    case 'no_code':
      return { reason: 'missing-code' };
    case 'invalid_code':
    case 'unable_to_get_user_info':
      return { reason: 'invalid-response' };
    default:
      return { reason: 'kpi-id-error' };
  }
};

const fail = (ctx: AuthHookContext, failure: KPIIDFailure, details?: unknown) => {
  console.error('KPI ID login failed:', { ...failure, details });

  const url = new URL(KPIID_FAILED_PATH, BASE_URL);

  url.searchParams.set('reason', failure.reason);

  if (failure.status !== undefined) {
    url.searchParams.set('status', String(failure.status));
  }

  deleteSessionCookie(ctx);

  return ctx.redirect(url.href);
};

// Better Auth signs the person in; the Campus accounts, the picker among several and the failure page are ours.
const completeKPIIDSignIn = async (ctx: AuthHookContext) => {
  const signedIn = ctx.context.newSession;

  if (!signedIn) {
    const location = ctx.context.responseHeaders?.get('location');
    const error = location ? new URL(location, BASE_URL).searchParams.get('error') : null;

    throw fail(ctx, toFailure(error), error);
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
      throw fail(ctx, { reason: 'api', status: error.status });
    }

    throw fail(ctx, { reason: 'network' }, error instanceof Error ? error.message : error);
  }

  if (!accounts.length) {
    throw fail(ctx, { reason: 'no-accounts' }, { subject: identity.subject });
  }

  // Client-supplied, but it only picks among the person's own accounts.
  const username = (await getOAuthState<{ username?: string }>())?.username;
  const active =
    accounts.length === 1 ? accounts[0] : accounts.find((account) => username && account.username === username);

  if (!active && username) {
    throw fail(ctx, { reason: 'username-mismatch' });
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

    throw ctx.redirect(new URL('/login/kpi-id', BASE_URL).href);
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
 * Completes a KPI ID sign-in: finds the person's Campus accounts, shows the picker among several and sends every failure
 * to the failure page.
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
