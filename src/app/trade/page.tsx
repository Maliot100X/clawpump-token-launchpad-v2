'use client';

import { useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, VersionedTransaction } from '@solana/web3.js';
import Navbar from '@/components/Navbar';
import { CLAW_DECIMALS, CLAW_MINT, SOL_MINT } from '@/lib/constants';

type Side = 'buy' | 'sell';

interface QuoteResponse {
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string;
  priceImpactPct?: string;
  [key: string]: unknown;
}

export default function TradePage() {
  const { connection } = useConnection();
  const { publicKey, signTransaction } = useWallet();

  const [tokenMint, setTokenMint] = useState('');
  const [side, setSide] = useState<Side>('buy');
  const [amount, setAmount] = useState('');
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txSig, setTxSig] = useState<string | null>(null);

  function validateMint(m: string): boolean {
    try {
      new PublicKey(m);
      return true;
    } catch {
      return false;
    }
  }

  async function fetchQuote() {
    setError(null);
    setQuote(null);
    setTxSig(null);
    if (!tokenMint || !validateMint(tokenMint)) {
      setError('Enter a valid token mint address.');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError('Enter a positive amount.');
      return;
    }
    const inputMint = side === 'buy' ? CLAW_MINT : tokenMint;
    const outputMint = side === 'buy' ? tokenMint : CLAW_MINT;
    const rawAmount = Math.floor(
      Number(amount) * 10 ** CLAW_DECIMALS
    ).toString();

    setLoadingQuote(true);
    try {
      const url = new URL('/api/jupiter/quote', window.location.origin);
      url.searchParams.set('inputMint', inputMint);
      url.searchParams.set('outputMint', outputMint);
      url.searchParams.set('amount', rawAmount);
      url.searchParams.set('slippageBps', '100');
      const res = await fetch(url.toString());
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.detail || 'Quote failed');
      }
      setQuote(data as QuoteResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoadingQuote(false);
    }
  }

  async function executeSwap() {
    if (!publicKey || !signTransaction || !quote) return;
    setError(null);
    setSwapping(true);
    try {
      const res = await fetch('/api/jupiter/swap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteResponse: quote,
          userPublicKey: publicKey.toBase58(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.detail || 'Swap build failed');
      }
      const swapTxB64 = data.swapTransaction as string;
      const tx = VersionedTransaction.deserialize(
        Buffer.from(swapTxB64, 'base64')
      );
      const signed = await signTransaction(tx);
      const sig = await connection.sendRawTransaction(signed.serialize(), {
        skipPreflight: false,
      });
      setTxSig(sig);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setSwapping(false);
    }
  }

  const priceDisplay = quote
    ? (() => {
        const inAmt = Number(quote.inAmount) / 10 ** CLAW_DECIMALS;
        const outAmt = Number(quote.outAmount) / 10 ** CLAW_DECIMALS;
        if (inAmt === 0) return '—';
        return (outAmt / inAmt).toFixed(6);
      })()
    : '—';

  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <Navbar />
      <div className="mx-auto max-w-xl px-6 py-12">
        <h1 className="text-4xl font-bold mb-2">Trade</h1>
        <p className="text-gray-400 mb-8">
          Swap CLAW for any launched token via Jupiter.
        </p>

        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 space-y-4">
          <label className="block">
            <span className="block text-sm text-gray-300 mb-1">
              Token Mint Address
            </span>
            <input
              type="text"
              value={tokenMint}
              onChange={(e) => setTokenMint(e.target.value.trim())}
              placeholder={SOL_MINT}
              className="input font-mono text-xs"
            />
          </label>

          <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-950 p-1 border border-gray-800">
            <button
              onClick={() => setSide('buy')}
              className={`py-2 rounded font-semibold transition ${
                side === 'buy'
                  ? 'bg-green-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Buy
            </button>
            <button
              onClick={() => setSide('sell')}
              className={`py-2 rounded font-semibold transition ${
                side === 'sell'
                  ? 'bg-red-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Sell
            </button>
          </div>

          <label className="block">
            <span className="block text-sm text-gray-300 mb-1">
              Amount ({side === 'buy' ? 'CLAW in' : 'token in'})
            </span>
            <input
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.0"
              className="input"
            />
          </label>

          <button
            onClick={fetchQuote}
            disabled={loadingQuote}
            className="w-full py-2 rounded border border-gray-700 hover:border-gray-500 disabled:opacity-50"
          >
            {loadingQuote ? 'Fetching…' : 'Get Quote'}
          </button>

          {quote && (
            <div className="rounded-lg bg-gray-950 border border-gray-800 p-4 text-sm">
              <Row k="In" v={`${Number(quote.inAmount) / 10 ** CLAW_DECIMALS}`} />
              <Row
                k="Out"
                v={`${Number(quote.outAmount) / 10 ** CLAW_DECIMALS}`}
              />
              <Row k="Price" v={priceDisplay} />
              {quote.priceImpactPct && (
                <Row
                  k="Impact"
                  v={`${(Number(quote.priceImpactPct) * 100).toFixed(3)}%`}
                />
              )}
            </div>
          )}

          {error && (
            <div className="text-red-400 text-sm bg-red-900/20 border border-red-900/50 rounded p-3">
              {error}
            </div>
          )}

          <button
            onClick={executeSwap}
            disabled={!quote || !publicKey || swapping}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {swapping
              ? 'Swapping…'
              : publicKey
              ? `Swap ${side === 'buy' ? 'CLAW → Token' : 'Token → CLAW'}`
              : 'Connect Wallet'}
          </button>

          {txSig && (
            <a
              href={`https://explorer.solana.com/tx/${txSig}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center text-cyan-300 hover:text-cyan-200 text-sm underline break-all"
            >
              View transaction: {txSig}
            </a>
          )}
        </div>
      </div>

      <style jsx global>{`
        .input {
          width: 100%;
          background: #0f0f15;
          border: 1px solid #1f2937;
          border-radius: 0.5rem;
          padding: 0.6rem 0.75rem;
          color: white;
          font-size: 0.95rem;
        }
        .input:focus {
          outline: none;
          border-color: #a855f7;
        }
      `}</style>
    </main>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between py-1">
      <span className="text-gray-400">{k}</span>
      <span className="font-mono">{v}</span>
    </div>
  );
}
