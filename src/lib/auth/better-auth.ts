import 'server-only';
import { createAuth } from '@kpi-ua/ui/auth/server';

import { readIdTokenClaims, readIds } from '@/lib/kpi-id';
import {
  SESSION_ABSOLUTE_SECONDS,
  SESSION_IDLE_SECONDS,
  SESSION_TOUCH_INTERVAL_SECONDS,
} from '@/lib/session/constants';
import { KPIID_CALLBACK_PATH, KPIID_FAILED_PATH } from '@/proxy/contants';

import { campusPassword } from './campus-password-plugin';
import { KPIID_PROVIDER_ID, kpiIdAccounts } from './kpi-id-accounts-plugin';

export { KPIID_PROVIDER_ID };

const BASE_URL = process.env.BETTER_AUTH_URL!;

export const auth = createAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  providerId: KPIID_PROVIDER_ID,
  sessionLifetimeSeconds: SESSION_ABSOLUTE_SECONDS,
  sessionIdleSeconds: SESSION_IDLE_SECONDS,
  sessionTouchIntervalSeconds: SESSION_TOUCH_INTERVAL_SECONDS,
  // ecampus signs its own tokens for the Campus API and never calls KPI ID again.
  storeAccountCookie: false,
  advanced: { cookiePrefix: 'ecampus' },
  // The proxy reads the session on every request through auth.handler, which is rate-limited in production.
  rateLimit: { customRules: { '/get-session': false } },
  errorURL: new URL(KPIID_FAILED_PATH, BASE_URL).href,
  userFields: {
    kpiId: { type: 'json', required: false },
    campus: { type: 'json', required: false },
  },
  oidc: {
    clientId: process.env.KPI_ID_APP_ID!,
    clientSecret: process.env.KPI_ID_APP_SECRET,
    authentication: 'post',
    discoveryUrl: new URL('.well-known/openid-configuration', process.env.KPI_ID_URL).href,
    // The redirect URI registered in KPI ID; its route hands the request to Better Auth's callback.
    redirectURI: new URL(KPIID_CALLBACK_PATH, BASE_URL).href,
    scopes: ['student_ids', 'employee_ids'],
    requireIdTokenVerification: true,
  },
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
  plugins: [kpiIdAccounts(), campusPassword()],
});
