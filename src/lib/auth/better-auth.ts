import 'server-only';
import { betterAuth } from 'better-auth';
import { nextCookies } from 'better-auth/next-js';
import { genericOAuth } from 'better-auth/plugins';

import { readIdTokenClaims, readIds } from '@/lib/kpi-id';
import {
  SESSION_ABSOLUTE_SECONDS,
  SESSION_IDLE_SECONDS,
  SESSION_TOUCH_INTERVAL_SECONDS,
} from '@/lib/session/constants';
import { KPIID_CALLBACK_PATH } from '@/proxy/contants';

import { campusPassword } from './campus-password-plugin';
import { KPIID_PROVIDER_ID, kpiIdAccounts } from './kpi-id-accounts-plugin';

export { KPIID_PROVIDER_ID };

const BASE_URL = process.env.BETTER_AUTH_URL!;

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
    kpiIdAccounts(),
    campusPassword(),
    // Must stay last: applies the cookies of auth.api calls in Server Actions.
    nextCookies(),
  ],
});
