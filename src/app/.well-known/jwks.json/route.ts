import { NextResponse } from 'next/server';

import { getJwks } from '@/lib/session/signing';

// The public keys core-api checks the tokens of ecampus with (KBX-1789). Public by design.
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await getJwks(), { headers: { 'Cache-Control': 'public, max-age=300' } });
}
