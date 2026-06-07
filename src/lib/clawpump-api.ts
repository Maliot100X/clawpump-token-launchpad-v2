import { CLAWPUMP_API } from './constants';

export interface TreasuryStatus {
  balance: number;
  totalCollected: number;
  totalDistributed: number;
}

export interface LaunchPayload {
  name: string;
  symbol: string;
  imageUrl: string;
  agentId: string;
}

export interface LaunchResponse {
  id: string;
  mint: string;
  poolAddress: string;
  name: string;
  symbol: string;
  imageUrl: string;
  agentId: string;
  createdAt: string;
}

export interface AgentFeeEarnings {
  agentId: string;
  totalEarned: number;
  pending: number;
  paid: number;
}

export interface UploadResponse {
  url: string;
}

async function request<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${CLAWPUMP_API}${path}`, init);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `ClawPump API ${path} failed: ${response.status} ${response.statusText} ${body}`
    );
  }
  return (await response.json()) as T;
}

export async function checkTreasury(): Promise<TreasuryStatus> {
  return request<TreasuryStatus>('/api/treasury');
}

export async function launchToken(
  name: string,
  symbol: string,
  imageUrl: string,
  agentId: string
): Promise<LaunchResponse> {
  const payload: LaunchPayload = { name, symbol, imageUrl, agentId };
  return request<LaunchResponse>('/api/launch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function getLaunches(): Promise<LaunchResponse[]> {
  return request<LaunchResponse[]>('/api/launches');
}

export async function getAgentFees(
  agentId: string
): Promise<AgentFeeEarnings> {
  const params = new URLSearchParams({ agentId });
  return request<AgentFeeEarnings>(
    `/api/fees/earnings?${params.toString()}`
  );
}

export async function uploadImage(file: File | Blob): Promise<UploadResponse> {
  const form = new FormData();
  form.append('file', file);
  const response = await fetch(`${CLAWPUMP_API}/api/upload`, {
    method: 'POST',
    body: form,
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `ClawPump API /api/upload failed: ${response.status} ${response.statusText} ${body}`
    );
  }
  return (await response.json()) as UploadResponse;
}
