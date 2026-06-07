import { NextRequest, NextResponse } from 'next/server';
import { getQuote } from '@/lib/jupiter';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const inputMint = searchParams.get('inputMint');
  const outputMint = searchParams.get('outputMint');
  const amount = searchParams.get('amount');
  const slippageBpsRaw = searchParams.get('slippageBps');

  if (!inputMint || !outputMint || !amount) {
    return NextResponse.json(
      { error: 'Missing required query params: inputMint, outputMint, amount' },
      { status: 400 }
    );
  }

  const slippageBps = slippageBpsRaw ? Number(slippageBpsRaw) : 50;
  if (!Number.isFinite(slippageBps) || slippageBps < 0) {
    return NextResponse.json(
      { error: 'slippageBps must be a non-negative number' },
      { status: 400 }
    );
  }

  try {
    const quote = await getQuote(inputMint, outputMint, amount, slippageBps);
    return NextResponse.json(quote, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to fetch Jupiter quote', detail: message },
      { status: 502 }
    );
  }
}
