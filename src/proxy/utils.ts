import { NextRequest, NextResponse } from 'next/server';
import { trim } from 'radash';
import UrlPattern from 'url-pattern';

import { LOCALES } from '@/i18n/routing';
import { LEGACY_TOKEN_COOKIE_NAME } from '@/lib/constants/common';
import { SESSION_COOKIE_NAME } from '@/lib/session/constants';

import { LOGIN_PATH, NOT_FOUND_PATH, ROOT_PATH } from './contants';

export const redirectWithIntl = (request: NextRequest, path: string) => {
  const url = request.nextUrl.clone();

  const [, locale] = url.pathname.split('/');

  url.pathname = `/${locale}/${trim(path, '/')}`;
  return NextResponse.redirect(url);
};

export const gotoRoot = (request: NextRequest) => redirectWithIntl(request, ROOT_PATH);
export const gotoLogin = (request: NextRequest) => redirectWithIntl(request, LOGIN_PATH);
export const gotoNotFound = (request: NextRequest) => NextResponse.rewrite(new URL(NOT_FOUND_PATH, request.url));

export const isRoot = (request: NextRequest) => {
  const pattern = new UrlPattern('(/)');

  return !!pattern.match(request.nextUrl.pathname);
};

export const needsLocaleHandling = (request: NextRequest) => {
  const pathname = request.nextUrl.pathname;

  const pathSegments = pathname.split('/').filter(Boolean);

  if (pathSegments.length > 0 && LOCALES.includes(pathSegments[0])) {
    return false;
  }

  return true;
};

export const matchesUrl = (request: NextRequest, url: string, strict = true) => {
  const pattern = new UrlPattern(`/:locale${url}${strict ? '' : '(/*)'}`);

  const match = pattern.match(request.nextUrl.pathname);

  if (!match) {
    return false;
  }

  return LOCALES.includes(match.locale);
};

export const matchesAnyUrl = (request: NextRequest, urls: string[], strict = true) =>
  urls.some((url) => matchesUrl(request, url, strict));

const MAIN_COOKIE_DOMAIN = process.env.MAIN_COOKIE_DOMAIN;

// Without a live session the cookies of a past one are dropped: a session cookie whose session ended, and the Campus
// API token of the sign-in before server-side sessions, which nothing reads any more.
export const dropStaleCookies = (request: NextRequest, response: NextResponse) => {
  if (request.cookies.has(SESSION_COOKIE_NAME)) {
    response.cookies.delete(SESSION_COOKIE_NAME);
  }

  if (request.cookies.has(LEGACY_TOKEN_COOKIE_NAME)) {
    response.cookies.delete({ name: LEGACY_TOKEN_COOKIE_NAME, domain: MAIN_COOKIE_DOMAIN });
  }

  return response;
};
