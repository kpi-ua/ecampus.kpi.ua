import { type NextRequest } from 'next/server';
import * as z from 'zod';

import { deleteSessionsOfAccounts } from '@/lib/session/store';
import { verifyMobileApiServiceToken } from '@/lib/session/verify-service-token';

// mobile-api ends the web sessions of accounts here (KBX-1789): the user signed out everywhere or changed the password
// in the app. The load balancer does not route this path from outside, but the token is checked all the same.
const bodySchema = z.object({
  accountIds: z.array(z.number().int().positive()).min(1).max(100),
  reason: z.enum(['user', 'password', 'support', 'account']),
});

export async function POST(request: NextRequest) {
  const [scheme, token] = request.headers.get('authorization')?.split(' ') ?? [];

  if (scheme?.toLowerCase() !== 'bearer' || !token || !(await verifyMobileApiServiceToken(token))) {
    return new Response(null, { status: 401 });
  }

  const body = bodySchema.safeParse(await request.json().catch(() => null));

  if (!body.success) {
    return new Response(null, { status: 400 });
  }

  const { accountIds, reason } = body.data;
  const count = await deleteSessionsOfAccounts(accountIds);

  console.info('Sessions revoked by mobile-api:', { accountIds, reason, count });

  return new Response(null, { status: 204 });
}
