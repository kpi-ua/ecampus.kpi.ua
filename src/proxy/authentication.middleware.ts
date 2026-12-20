import { NextRequest } from 'next/server';

import { SESSION_COOKIE_NAME } from '@/lib/session/constants';
import { findSession } from '@/lib/session/store';

import { codeOfHonorProxy } from './code-of-honor.proxy';
import { PUBLIC_PATHS } from './contants';
import { intlProxy } from './intl.proxy';
import { dropStaleCookies, gotoLogin, matchesAnyUrl } from './utils';

export const authenticationProxy = async (request: NextRequest) => {
  const secret = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = secret ? await findSession(secret) : null;

  if (session) {
    return codeOfHonorProxy(request, session);
  }

  if (matchesAnyUrl(request, PUBLIC_PATHS, false)) {
    return dropStaleCookies(request, intlProxy(request));
  }

  return dropStaleCookies(request, gotoLogin(request));
};
