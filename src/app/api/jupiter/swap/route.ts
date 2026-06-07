import { NextRequest, NextResponse } from 'next/server';
import { getSwapTransaction, JupiterQuoteResponse } from '@/lib/jupiter';

interface SwapRequestBody {
  quoteResponse?: unknown;
  userPublicKey?: unknown;
}

function isQuoteResponse(value: unknown): value is JupiterQuoteResponse {
  if (typeof value !== 'object' || value === null) return false;
  const q = value as Record<string, unknown>;
  return (
    typeof q.inputMint === 'string' &&
    typeof q.outputMint === 'string' &&
    typeof q.inAmount === 'string' &&
    typeof q.outAmount === 'string'
  );
}

export async function POST(request: NextRequest) {
  let body: SwapRequestBody;
  try {
    body = (await request.json()) as SwapRequestBody;
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON body' },
      { status: 400 }
    );
  }

  const { quoteResponse, userPublicKey } = body;

  if (!isQuoteResponse(quoteResponse)) {
    return NextResponse.json(
      { error: 'Missing or invalid quoteResponse' },
      { status: 400 }
    );
  }

  if (typeof userPublicKey !== 'string' || userPublicKey.length === 0) {
    return NextResponse.json(
      { error: 'Missing or invalid userPublicKey' },
      { status: 400 }
    );
  }

  try {
    const swap = await getSwapTransaction(quoteResponse, userPublicKey);
    return NextResponse.json(swap, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to build swap transaction', detail: message },
      { status: 502 }
    );
  }
}
