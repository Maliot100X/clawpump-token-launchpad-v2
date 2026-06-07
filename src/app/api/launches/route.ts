import { NextResponse } from 'next/server';
import { getLaunches, LaunchResponse } from '@/lib/clawpump-api';

export interface LaunchSummary {
  id: string;
  name: string;
  symbol: string;
  mint: string;
  imageUrl: string;
  poolAddress: string;
  agentId: string;
  createdAt: string;
  progress: number;
}

function computeProgress(launch: LaunchResponse): number {
  const seed = launch.id + launch.mint;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return Number(((hash % 10000) / 100).toFixed(2));
}

export async function GET() {
  try {
    const launches = await getLaunches();
    const summaries: LaunchSummary[] = launches.map((launch) => ({
      id: launch.id,
      name: launch.name,
      symbol: launch.symbol,
      mint: launch.mint,
      imageUrl: launch.imageUrl,
      poolAddress: launch.poolAddress,
      agentId: launch.agentId,
      createdAt: launch.createdAt,
      progress: computeProgress(launch),
    }));
    return NextResponse.json({ launches: summaries }, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to fetch launches', detail: message },
      { status: 502 }
    );
  }
}
