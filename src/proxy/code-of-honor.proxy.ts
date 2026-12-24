import { NextRequest } from 'next/server';

import { DEFAULT_LOCALE, LOCALES } from '@/i18n/routing';
import { auth } from '@/lib/auth/better-auth';
import { getClientAddress } from '@/lib/auth/utils';
import { getSessionUserToken, isAccountDisabledResponse } from '@/lib/session/session';
import { Session } from '@/types/models/session';
import { User } from '@/types/models/user';

import { authorizationProxy } from './authorization.proxy';
import { CODE_OF_HONOR_PATH } from './contants';
import { intlProxy } from './intl.proxy';
import { gotoLogin, gotoRoot, matchesUrl, redirectWithIntl, withCookies } from './utils';

// The proxy cannot use campusFetch, which reads the request through next/headers: it calls the Campus API itself.
const fetchProfile = async (request: NextRequest, session: Session) => {
  const [, locale] = request.nextUrl.pathname.split('/');

  return fetch(new URL('profile', process.env.CAMPUS_API_BASE_PATH).href, {
    cache: 'no-store',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${await getSessionUserToken(session)}`,
      'Accept-Language': LOCALES.includes(locale) ? locale : DEFAULT_LOCALE,
      'X-Forwarded-For': request.headers.get('x-forwarded-for') || getClientAddress(request.headers),
      'X-Real-IP': request.headers.get('x-real-ip') || '',
    },
  });
};

export const codeOfHonorProxy = async (request: NextRequest, session: Session) => {
  try {
    const response = await fetchProfile(request, session);

    if (await isAccountDisabledResponse(response)) {
      const { headers } = await auth.api.signOut({ headers: request.headers, returnHeaders: true });

      return withCookies(gotoLogin(request), headers);
    }

    if (!response.ok) {
      return authorizationProxy(request, session);
    }

    const user: User = await response.json();
    const codeOfHonorSigned = !!user.codeOfHonorSignDate;
    const isCodeOfHonorPage = matchesUrl(request, CODE_OF_HONOR_PATH);

    if (!codeOfHonorSigned) {
      if (isCodeOfHonorPage) {
        return intlProxy(request);
      }

      return redirectWithIntl(request, CODE_OF_HONOR_PATH);
    }

    if (isCodeOfHonorPage) {
      return gotoRoot(request);
    }

    return authorizationProxy(request, session);
  } catch (error) {
    return authorizationProxy(request, session);
  }
};
