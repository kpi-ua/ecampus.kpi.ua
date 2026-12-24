import { NextRequest } from 'next/server';

import { auth } from '@/lib/auth/better-auth';
import { AuthSession, toSession } from '@/lib/session/session';

import { codeOfHonorProxy } from './code-of-honor.proxy';
import { PUBLIC_PATHS } from './contants';
import { intlProxy } from './intl.proxy';
import { gotoLogin, matchesAnyUrl, withCookies } from './utils';

// Through auth.handler, not auth.api: the nextCookies plugin skips the idle refresh for an RSC request, which every
// client-side navigation is, and only the proxy can write that refresh.
const readSession = async (request: NextRequest) => {
  const response = await auth.handler(
    new Request(new URL('/api/auth/get-session', request.url), { headers: request.headers }),
  );
  const authSession: AuthSession | null = response.ok ? await response.json() : null;

  return { headers: response.headers, authSession };
};

// Server Components cannot write the cookies of Better Auth, so they are passed on here: the refresh of a live session,
// the removal of an ended one.
export const authenticationProxy = async (request: NextRequest) => {
  const { headers, authSession } = await readSession(request);
  const session = authSession ? toSession(authSession) : null;

  if (session) {
    return withCookies(await codeOfHonorProxy(request, session), headers);
  }

  if (matchesAnyUrl(request, PUBLIC_PATHS, false)) {
    return withCookies(intlProxy(request), headers);
  }

  return withCookies(gotoLogin(request), headers);
};
