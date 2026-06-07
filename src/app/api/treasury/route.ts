import { NextResponse } from 'next/server';
import { checkTreasury } from '@/lib/clawpump-api';

export async function GET() {
  try {
    const status = await checkTreasury();
    return NextResponse.json(status, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to fetch treasury status', detail: message },
      { status: 502 }
    );
  }
}
