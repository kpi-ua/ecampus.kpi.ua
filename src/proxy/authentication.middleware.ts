import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/better-auth';
import { AuthSession, toSession } from '@/lib/session/session';

import { codeOfHonorProxy } from './code-of-honor.proxy';
import { PUBLIC_PATHS } from './contants';
import { intlProxy } from './intl.proxy';
import { dropStaleCookies, gotoLogin, matchesAnyUrl } from './utils';

// Through auth.handler, not auth.api: the nextCookies plugin skips the idle refresh for an RSC request, which every
// client-side navigation is, and only the proxy can write that refresh.
const readSession = async (request: NextRequest) => {
  const response = await auth.handler(
    new Request(new URL('/api/auth/get-session', request.url), { headers: request.headers }),
  );
  const authSession: AuthSession | null = response.ok ? await response.json() : null;

  return { headers: response.headers, authSession };
};

// Better Auth writes the session cookie again here when the idle lifetime is due: Server Components cannot. A cookie
// the proxy has set itself (dropped after account_disabled) is not written back.
const withCookies = (response: NextResponse, headers: Headers) => {
  headers
    .getSetCookie()
    .filter((cookie) => !response.cookies.has(cookie.slice(0, cookie.indexOf('='))))
    .forEach((cookie) => response.headers.append('set-cookie', cookie));

  return response;
};

export const authenticationProxy = async (request: NextRequest) => {
  const { headers, authSession } = await readSession(request);
  const session = authSession ? toSession(authSession) : null;

  if (session) {
    return withCookies(await codeOfHonorProxy(request, session), headers);
  }

  if (matchesAnyUrl(request, PUBLIC_PATHS, false)) {
    return dropStaleCookies(request, intlProxy(request));
  }

  return dropStaleCookies(request, gotoLogin(request));
};
