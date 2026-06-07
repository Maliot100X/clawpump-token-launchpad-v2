import { JUPITER_API } from './constants';

export interface JupiterQuoteResponse {
  inputMint: string;
  inAmount: string;
  outputMint: string;
  outAmount: string;
  otherAmountThreshold: string;
  swapMode: string;
  slippageBps: number;
  platformFee: { amount: string; feeBps: number } | null;
  priceImpactPct: string;
  routePlan: Array<{
    swapInfo: {
      ammKey: string;
      label?: string;
      inputMint: string;
      outputMint: string;
      inAmount: string;
      outAmount: string;
      feeAmount: string;
      feeMint: string;
    };
    percent: number;
  }>;
  contextSlot?: number;
  timeTaken?: number;
}

export interface JupiterSwapResponse {
  swapTransaction: string;
  lastValidBlockHeight: number;
  prioritizationFeeLamports?: number;
}

export async function getQuote(
  inputMint: string,
  outputMint: string,
  amount: bigint | number | string,
  slippageBps: number
): Promise<JupiterQuoteResponse> {
  const params = new URLSearchParams({
    inputMint,
    outputMint,
    amount: amount.toString(),
    slippageBps: slippageBps.toString(),
  });
  const response = await fetch(`${JUPITER_API}/quote?${params.toString()}`);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Jupiter quote failed: ${response.status} ${response.statusText} ${body}`
    );
  }
  return (await response.json()) as JupiterQuoteResponse;
}

export async function getSwapTransaction(
  quoteResponse: JupiterQuoteResponse,
  userPublicKey: string
): Promise<JupiterSwapResponse> {
  const response = await fetch(`${JUPITER_API}/swap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      quoteResponse,
      userPublicKey,
      wrapAndUnwrapSol: true,
      dynamicComputeUnitLimit: true,
    }),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Jupiter swap failed: ${response.status} ${response.statusText} ${body}`
    );
  }
  return (await response.json()) as JupiterSwapResponse;
}
