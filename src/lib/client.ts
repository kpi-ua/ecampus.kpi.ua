'use server';

import { getLocale } from 'next-intl/server';
import { headers as nextHeaders } from 'next/headers';
import { redirect } from 'next/navigation';

import { DEFAULT_LOCALE } from '@/i18n/routing';
import { endCurrentSession, getSession, getSessionUserToken, isAccountDisabledResponse } from '@/lib/session/session';
import { LOGIN_PATH } from '@/proxy/contants';

const getLocaleSafe = async () => {
  try {
    return getLocale();
  } catch (error) {
    return DEFAULT_LOCALE;
  }
};

const Client = (basePath: string) => {
  return async <T>(url: string | URL, options: RequestInit = {}) => {
    const { headers = {}, ...otherOptions } = options;
    const session = await getSession();
    const token = session ? await getSessionUserToken(session) : undefined;
    const locale = await getLocaleSafe();

    const input = new URL(url, basePath).href;

    const contentType = new Headers(headers).get('Content-type') ?? 'application/json';
    const resolvedHeaders = await nextHeaders();

    const cacheOption = 'next' in otherOptions ? {} : { cache: 'no-cache' as const };

    const response = await fetch<T>(input, {
      ...cacheOption,
      headers: {
        Accept: 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
        'Content-Type': contentType,
        'Accept-Language': locale,
        'X-Forwarded-For': resolvedHeaders.get('x-forwarded-for') || '',
        'X-Real-IP': resolvedHeaders.get('x-real-ip') || '',
        ...headers,
      },
      ...otherOptions,
    });

    // The account was removed or blocked: its session is over.
    if (session && (await isAccountDisabledResponse(response))) {
      await endCurrentSession();
      redirect(LOGIN_PATH);
    }

    return response;
  };
};

export const campusFetch = Client(process.env.CAMPUS_API_BASE_PATH!);
