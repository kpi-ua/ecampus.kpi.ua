import { type NextRequest } from 'next/server';

import { auth, KPIID_PROVIDER_ID } from '@/lib/auth/better-auth';

// The redirect URI registered in KPI ID. Better Auth checks the response and redeems the code; the after-hook in
// src/lib/auth/kpi-id-accounts-plugin.ts finds the Campus accounts and sends every failure to the failure page.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);

  url.pathname = `/api/auth/callback/${KPIID_PROVIDER_ID}`;

  return auth.handler(new Request(url, { headers: request.headers }));
}
