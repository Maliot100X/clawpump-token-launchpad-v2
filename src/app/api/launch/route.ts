import { NextRequest, NextResponse } from 'next/server';
import { launchToken } from '@/lib/clawpump-api';

interface LaunchRequestBody {
  name?: unknown;
  symbol?: unknown;
  imageUrl?: unknown;
  agentId?: unknown;
}

export async function POST(request: NextRequest) {
  let body: LaunchRequestBody;
  try {
    body = (await request.json()) as LaunchRequestBody;
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON body' },
      { status: 400 }
    );
  }

  const { name, symbol, imageUrl, agentId } = body;

  if (
    typeof name !== 'string' ||
    typeof symbol !== 'string' ||
    typeof imageUrl !== 'string' ||
    typeof agentId !== 'string'
  ) {
    return NextResponse.json(
      {
        error:
          'Missing or invalid fields: name, symbol, imageUrl, agentId must be strings',
      },
      { status: 400 }
    );
  }

  try {
    const result = await launchToken(name, symbol, imageUrl, agentId);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to launch token', detail: message },
      { status: 502 }
    );
  }
}
