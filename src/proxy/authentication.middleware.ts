import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/better-auth';
import { toSession } from '@/lib/session/session';

import { codeOfHonorProxy } from './code-of-honor.proxy';
import { PUBLIC_PATHS } from './contants';
import { intlProxy } from './intl.proxy';
import { dropStaleCookies, gotoLogin, matchesAnyUrl } from './utils';

// Better Auth writes the session cookie again here when the idle lifetime is due: Server Components cannot.
const withCookies = (response: NextResponse, headers: Headers) => {
  headers.getSetCookie().forEach((cookie) => response.headers.append('set-cookie', cookie));

  return response;
};

export const authenticationProxy = async (request: NextRequest) => {
  const { headers, response: authSession } = await auth.api.getSession({
    headers: request.headers,
    returnHeaders: true,
  });
  const session = authSession ? toSession(authSession) : null;

  if (session) {
    return withCookies(await codeOfHonorProxy(request, session), headers);
  }

  if (matchesAnyUrl(request, PUBLIC_PATHS, false)) {
    return dropStaleCookies(request, intlProxy(request));
  }

  return dropStaleCookies(request, gotoLogin(request));
};
