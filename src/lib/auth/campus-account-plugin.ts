import 'server-only';
import type { BetterAuthPlugin } from 'better-auth';
import { APIError, createAuthEndpoint, sessionMiddleware } from 'better-auth/api';
import { setSessionCookie } from 'better-auth/cookies';
import * as z from 'zod';

import { getAccount } from '@/lib/session/core-auth';
import { CampusSessionData } from '@/types/models/session';

import { setLegacySessionCookie, toSessionAccount } from './utils';

/**
 * Makes another Campus account of the session active, with its rights read again. The session lives in its cookie,
 * so the cookie is written again; its absolute lifetime stays as the sign-in set it.
 */
export const campusAccount = () =>
  ({
    id: 'campus-account',
    endpoints: {
      switchCampusAccount: createAuthEndpoint(
        '/campus-account/switch',
        {
          method: 'POST',
          body: z.object({ accountId: z.number().int().positive() }),
          use: [sessionMiddleware],
          // Called from a Server Action only.
          metadata: { SERVER_ONLY: true },
        },
        async (ctx) => {
          const { session, user } = ctx.context.session;
          const campus = user.campus as CampusSessionData | undefined;

          // An administrator signed in on behalf of a user holds that user's account only.
          if (!campus || campus.actor || !campus.accounts.some((account) => account.id === ctx.body.accountId)) {
            throw new APIError('FORBIDDEN', { code: 'not_in_session', message: 'not_in_session' });
          }

          const account = await getAccount(ctx.body.accountId);

          if (!account?.active) {
            throw new APIError('FORBIDDEN', { code: 'account_unavailable', message: 'account_unavailable' });
          }

          const accounts = campus.accounts.map((item) => (item.id === account.id ? toSessionAccount(account) : item));

          await setSessionCookie(ctx, {
            session,
            user: { ...user, campus: { ...campus, accounts, activeAccountId: account.id } } as typeof user,
          });
          setLegacySessionCookie(ctx, account.sessionId);

          return ctx.json({ status: true });
        },
      ),
    },
  }) satisfies BetterAuthPlugin;
