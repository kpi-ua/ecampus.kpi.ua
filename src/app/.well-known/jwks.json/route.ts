import { NextResponse } from 'next/server';

import { getJwks } from '@/lib/session/signing';

// The public keys core-api and mobile-api check the tokens of ecampus with (KBX-1789). Public by design.
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(getJwks(), { headers: { 'Cache-Control': 'public, max-age=300' } });
}
