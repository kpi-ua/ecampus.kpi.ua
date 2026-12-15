import { NextRequest } from 'next/server';
import UrlPattern from 'url-pattern';

import { hasModuleAccess } from '@/lib/jwt';

import { MODULES_BASE_PATH } from './contants';
import { intlProxy } from './intl.proxy';
import { getAuthInfo, gotoNotFound, matchesUrl } from './utils';

const isAuthorized = async (request: NextRequest) => {
  const payload = getAuthInfo(request);

  if (!payload) {
    return false;
  }

  const pattern = new UrlPattern('/:locale/module/:module(/*)');

  const match = pattern.match(request.nextUrl.pathname);

  if (!match) {
    return false;
  }

  const { module } = match;

  return hasModuleAccess(payload.modules, module);
};

export const authorizationProxy = async (request: NextRequest) => {
  // Skip authorization check for non-restricted pages
  if (!matchesUrl(request, MODULES_BASE_PATH, false)) {
    return intlProxy(request);
  }

  const authorized = await isAuthorized(request);

  if (!authorized) {
    return gotoNotFound(request);
  }

  return intlProxy(request);
};
