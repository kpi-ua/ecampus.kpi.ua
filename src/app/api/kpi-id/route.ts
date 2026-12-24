import { getLocale } from 'next-intl/server';
import { NextResponse, type NextRequest } from 'next/server';

import { redirect } from '@/i18n/routing';
import { auth, KPIID_PROVIDER_ID } from '@/lib/auth/better-auth';
import { KPIID_RETRY_COOKIE_NAME, KPIID_RETRY_PARAM } from '@/lib/kpi-id';
import { KPIID_FAILED_PATH, ROOT_PATH } from '@/proxy/contants';

// Starts a KPI ID sign-in: the "Sign in with KPI ID" button and the KPI ID catalog (initiate login URI, with `iss` and
// `target_link_uri`, which are not needed) lead here; `username` picks the account the session starts with.
export async function GET(request: NextRequest) {
  const username = request.nextUrl.searchParams.get('username') || undefined;

  if (request.nextUrl.searchParams.has(KPIID_RETRY_PARAM) && !request.cookies.has(KPIID_RETRY_COOKIE_NAME)) {
    console.error('KPI ID login failed: the browser keeps no cookies');

    redirect({ href: { pathname: KPIID_FAILED_PATH, query: { error: 'state_mismatch' } }, locale: await getLocale() });
    return;
  }

  try {
    // Better Auth keeps state, nonce and the PKCE verifier in an encrypted cookie until the callback.
    const { headers, response } = await auth.api.signInSocial({
      body: {
        provider: KPIID_PROVIDER_ID,
        callbackURL: ROOT_PATH,
        disableRedirect: true,
        additionalData: username ? { username } : undefined,
      },
      headers: request.headers,
      returnHeaders: true,
    });

    if (!response.url) {
      throw new Error('Better Auth returned no authorization URL.');
    }

    const redirectResponse = NextResponse.redirect(response.url);

    headers.getSetCookie().forEach((cookie) => redirectResponse.headers.append('set-cookie', cookie));

    return redirectResponse;
  } catch (error) {
    console.error('KPI ID login could not start:', error);

    redirect({ href: { pathname: KPIID_FAILED_PATH, query: { error: 'network' } }, locale: await getLocale() });
    return;
  }
}
