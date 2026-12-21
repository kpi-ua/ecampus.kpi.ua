import 'server-only';
import type { BetterAuthPlugin } from 'better-auth';
import { APIError, createAuthEndpoint } from 'better-auth/api';
import { setSessionCookie } from 'better-auth/cookies';
import * as z from 'zod';

import { checkPassword, CoreAuthError } from '@/lib/session/core-auth';
import { CampusSessionData } from '@/types/models/session';

import { forgetSignIn, getClientAddress, setLegacySessionCookie, toSessionAccount } from './utils';

export const PASSWORD_ERROR_CODES = ['invalid_credentials', 'locked_out'] as const;

const refuse = (code: (typeof PASSWORD_ERROR_CODES)[number]) => new APIError('UNAUTHORIZED', { code, message: code });

/**
 * Password sign-in with the lockout of the Campus API; `admin:user` signs an administrator in on behalf of the user.
 */
export const campusPassword = () =>
  ({
    id: 'campus-password',
    endpoints: {
      signInCampusPassword: createAuthEndpoint(
        '/sign-in/campus-password',
        {
          method: 'POST',
          body: z.object({ username: z.string().min(1), password: z.string().min(1) }),
          // Called from the login Server Action only.
          metadata: { SERVER_ONLY: true },
        },
        async (ctx) => {
          let checked: Awaited<ReturnType<typeof checkPassword>>;

          try {
            checked = await checkPassword(ctx.body.username, ctx.body.password, getClientAddress(ctx.headers));
          } catch (error) {
            if (error instanceof CoreAuthError) {
              if (error.code === 'locked_out') {
                throw refuse('locked_out');
              }

              if (error.code === 'invalid_credentials' || error.code === 'invalid_request') {
                throw refuse('invalid_credentials');
              }
            }

            throw error;
          }

          const { account, actor } = checked;

          if (!account.active) {
            throw refuse('invalid_credentials');
          }

          const campus: CampusSessionData = {
            accounts: [toSessionAccount(account)],
            activeAccountId: account.id,
            actor: actor ? toSessionAccount(actor) : undefined,
            method: actor ? 'behalf' : 'password',
          };
          const user = await ctx.context.internalAdapter.createUser(
            {
              // Better Auth needs an email; none is used.
              email: `${account.id}@campus.invalid`,
              emailVerified: true,
              name: account.fullName,
              campus,
            },
            { method: 'credential' },
          );
          const session = await ctx.context.internalAdapter.createSession(user.id, false);

          await setSessionCookie(ctx, { session, user });
          await forgetSignIn(ctx.context.adapter, user.id);
          setLegacySessionCookie(ctx, account.sessionId);

          return ctx.json({ status: true });
        },
      ),
    },
  }) satisfies BetterAuthPlugin;
