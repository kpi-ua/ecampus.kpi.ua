import 'server-only';
import { betterAuth } from 'better-auth';
import { createAuthMiddleware, getOAuthState } from 'better-auth/api';
import { deleteSessionCookie, setSessionCookie } from 'better-auth/cookies';
import { nextCookies } from 'better-auth/next-js';
import { genericOAuth } from 'better-auth/plugins';

import { KPIID_ACCOUNTS_COOKIE_NAME, KPIID_COOKIE_MAX_AGE_SECONDS, readIdTokenClaims, readIds } from '@/lib/kpi-id';
import {
  SESSION_ABSOLUTE_SECONDS,
  SESSION_IDLE_SECONDS,
  SESSION_TOUCH_INTERVAL_SECONDS,
} from '@/lib/session/constants';
import { CoreAuthError, getKPIIDAccounts } from '@/lib/session/core-auth';
import { KPIID_CALLBACK_PATH, KPIID_FAILED_PATH, ROOT_PATH } from '@/proxy/contants';
import { KPIIDFailure } from '@/types/models/kpi-id-failure';
import { CampusSessionData, KPIIDIdentity } from '@/types/models/session';

import { campusPassword } from './campus-password-plugin';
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
    person: identity.subject,
    accounts: accounts.map(toSessionAccount),
    activeAccountId: active.id,
    method: 'kpi-id',
  };

  // Written again over the cookie Better Auth has just set, now with the Campus accounts in it. The first one is
  // expired: a data cookie that grows past one cookie is written in chunks, and the unchunked one would win.
  deleteSessionCookie(ctx, true);
  await setSessionCookie(ctx, {
    session: signedIn.session,
    user: { ...signedIn.user, campus } as typeof signedIn.user,
  });
  ctx.setCookie(KPIID_ACCOUNTS_COOKIE_NAME, '', { path: ROOT_PATH, maxAge: 0 });
  setLegacySessionCookie(ctx, active.sessionId);
};

export const auth = betterAuth({
  appName: 'eCampus',
  baseURL: BASE_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  // No database: the session lives in an encrypted cookie, users and sessions are only held for the sign-in itself.
  user: {
    additionalFields: {
      kpiId: { type: 'json', required: false },
      campus: { type: 'json', required: false },
    },
  },
  account: { storeAccountCookie: false },
  session: {
    // Fixed at sign-in: the absolute lifetime.
    expiresIn: SESSION_ABSOLUTE_SECONDS,
    cookieCache: {
      enabled: true,
      strategy: 'jwe',
      // The idle lifetime: a request after the touch interval writes the cookie again with the full idle lifetime.
      maxAge: SESSION_IDLE_SECONDS,
      refreshCache: { updateAge: SESSION_IDLE_SECONDS - SESSION_TOUCH_INTERVAL_SECONDS },
    },
  },
  advanced: { cookiePrefix: 'ecampus' },
  // The proxy reads the session on every request through auth.handler, which is rate-limited in production.
  rateLimit: { customRules: { '/get-session': false } },
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path === '/callback/:id' && ctx.params?.id === KPIID_PROVIDER_ID) {
        await completeKPIIDSignIn(ctx);
      }
    }),
  },
  plugins: [
    genericOAuth({
      config: [
        {
          providerId: KPIID_PROVIDER_ID,
          clientId: process.env.KPI_ID_APP_ID!,
          clientSecret: process.env.KPI_ID_APP_SECRET,
          authentication: 'post',
          discoveryUrl: new URL('.well-known/openid-configuration', process.env.KPI_ID_URL).href,
          // The redirect URI registered in KPI ID; its route hands the request to Better Auth's callback.
          redirectURI: new URL(KPIID_CALLBACK_PATH, BASE_URL).href,
          scopes: ['student_ids', 'employee_ids'],
          pkce: true,
          requireIdTokenVerification: true,
          // Called after the identity token was checked against the keys of KPI ID and the nonce of this sign-in.
          getUserInfo: async ({ idToken }) => {
            const claims = idToken ? readIdTokenClaims(idToken) : null;
            const subject = typeof claims?.sub === 'string' ? claims.sub : null;

            if (!claims || !subject) {
              return null;
            }

            return {
              id: subject,
              sub: subject,
              // Better Auth needs an email; KPI ID gives none and none is used.
              email: `${subject}@kpi-id.invalid`,
              emailVerified: true,
              name: subject,
              studentIds: readIds(claims.student_ids),
              employeeIds: readIds(claims.employee_ids),
            };
          },
          mapProfileToUser: ({ sub, studentIds, employeeIds }) => ({
            kpiId: { subject: String(sub), studentIds, employeeIds },
          }),
        },
      ],
    }),
    campusPassword(),
    // Must stay last: applies the cookies of auth.api calls in Server Actions.
    nextCookies(),
  ],
});
