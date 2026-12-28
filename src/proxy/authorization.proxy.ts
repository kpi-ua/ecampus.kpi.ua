import { NextRequest } from 'next/server';
import UrlPattern from 'url-pattern';

import { getActiveAccount } from '@/lib/session/session';
import { Session } from '@/types/models/session';

import { MODULES_BASE_PATH } from './contants';
import { intlProxy } from './intl.proxy';
import { gotoNotFound, matchesUrl } from './utils';

const isAuthorized = (request: NextRequest, session: Session) => {
  const pattern = new UrlPattern('/:locale/module/:module(/*)');

  const match = pattern.match(request.nextUrl.pathname);

  if (!match) {
    return false;
  }

  const { module } = match;

  if (module === 'dean-deputy' && process.env.APP_ENV !== 'development') {
    return false;
  }

  return getActiveAccount(session).modules.includes(module);
};

export const authorizationProxy = (request: NextRequest, session: Session) => {
  // Skip authorization check for non-restricted pages
  if (!matchesUrl(request, MODULES_BASE_PATH, false)) {
    return intlProxy(request);
  }

  if (!isAuthorized(request, session)) {
    return gotoNotFound(request);
  }

  return intlProxy(request);
};
