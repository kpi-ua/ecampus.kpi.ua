import 'server-only';
import type { BetterAuthPlugin } from 'better-auth';
import { APIError, createAuthEndpoint } from 'better-auth/api';
import { setSessionCookie } from 'better-auth/cookies';
import * as z from 'zod';

import { INVALID_CREDENTIALS_CODE, INVALID_REQUEST_CODE, LOCKED_OUT_CODE } from '@/lib/session/constants';
import { checkPassword, CoreAuthError } from '@/lib/session/core-auth';
import { CampusSessionData } from '@/types/models/session';

import { forgetSignIn, getClientAddress, setLegacySessionCookie, toSessionAccount } from './utils';

const refuse = (code: string) => new APIError('UNAUTHORIZED', { code, message: code });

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
              if (error.code === LOCKED_OUT_CODE) {
                throw refuse(LOCKED_OUT_CODE);
              }

              if (error.code === INVALID_CREDENTIALS_CODE || error.code === INVALID_REQUEST_CODE) {
                throw refuse(INVALID_CREDENTIALS_CODE);
              }
            }

            throw error;
          }

          const { account, actor } = checked;

          if (!account.active) {
            throw refuse(INVALID_CREDENTIALS_CODE);
          }

          const campus: CampusSessionData = {
            accounts: [toSessionAccount(account)],
            activeAccountId: account.id,
            actor: actor ? toSessionAccount(actor) : undefined,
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
          setLegacySessionCookie(ctx.setCookie, account.sessionId);

          return ctx.json({ status: true });
        },
      ),
    },
  }) satisfies BetterAuthPlugin;
