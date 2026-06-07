'use client';

import { useEffect, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { getAssociatedTokenAddress } from '@solana/spl-token';
import Navbar from '@/components/Navbar';
import { CLAW_DECIMALS, CLAW_MINT } from '@/lib/constants';

const MIN_CLAW_TO_LAUNCH = 1000;

interface LaunchResult {
  id: string;
  mint: string;
  poolAddress: string;
  name: string;
  symbol: string;
  imageUrl: string;
  agentId: string;
  createdAt: string;
}

export default function LaunchPage() {
  const { connection } = useConnection();
  const { publicKey } = useWallet();

  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [clawBalance, setClawBalance] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<LaunchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadBalance() {
      if (!publicKey) {
        setClawBalance(null);
        return;
      }
      try {
        const ata = await getAssociatedTokenAddress(
          new PublicKey(CLAW_MINT),
          publicKey
        );
        const info = await connection.getTokenAccountBalance(ata);
        if (!cancelled) {
          setClawBalance(info.value.uiAmount ?? 0);
        }
      } catch {
        if (!cancelled) setClawBalance(0);
      }
    }
    loadBalance();
    return () => {
      cancelled = true;
    };
  }, [connection, publicKey]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!publicKey) {
      setError('Connect a wallet first.');
      return;
    }
    if (!name || !symbol || !imageUrl) {
      setError('Name, symbol and image URL are required.');
      return;
    }
    if (clawBalance !== null && clawBalance < MIN_CLAW_TO_LAUNCH) {
      setError(
        `You need at least ${MIN_CLAW_TO_LAUNCH} CLAW to launch (you have ${clawBalance}).`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/launch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          symbol,
          imageUrl,
          agentId: publicKey.toBase58(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.detail || 'Launch failed');
      }
      setResult(data as LaunchResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setSubmitting(false);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <Navbar />
      <div className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="text-4xl font-bold mb-2">Launch a Token</h1>
        <p className="text-gray-400 mb-8">
          Deploy a token with a Meteora dynamic bonding curve, quoted in CLAW.
        </p>

        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4 mb-6 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase text-gray-400">CLAW Balance</div>
            <div className="text-xl font-semibold">
              {publicKey
                ? clawBalance === null
                  ? 'Loading…'
                  : `${clawBalance.toLocaleString()} CLAW`
                : 'Wallet not connected'}
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Min {MIN_CLAW_TO_LAUNCH.toLocaleString()} CLAW · {CLAW_DECIMALS} dp
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-gray-800 bg-gray-900/50 p-6"
        >
          <Field label="Token Name">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ClawPump Coin"
              className="input"
            />
          </Field>

          <Field label="Symbol">
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              maxLength={10}
              placeholder="CPC"
              className="input"
            />
          </Field>

          <Field label="Description">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="A short description of your token."
              className="input"
            />
          </Field>

          <Field label="Image">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="block text-sm text-gray-400"
            />
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="or paste an image URL"
              className="input mt-2"
            />
          </Field>

          {error && (
            <div className="text-red-400 text-sm bg-red-900/20 border border-red-900/50 rounded p-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !publicKey}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {submitting ? 'Launching…' : 'Launch Token'}
          </button>
        </form>

        {result && (
          <div className="mt-6 rounded-xl border border-green-700/50 bg-green-900/20 p-6">
            <h2 className="text-xl font-bold mb-3 text-green-300">
              Token Launched
            </h2>
            <dl className="space-y-2 text-sm">
              <Row k="Mint" v={result.mint} />
              <Row k="Pool" v={result.poolAddress} />
              <Row k="Name" v={result.name} />
              <Row k="Symbol" v={result.symbol} />
            </dl>
            <a
              href={`https://explorer.solana.com/address/${result.mint}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-4 px-4 py-2 rounded bg-purple-600 hover:bg-purple-500 text-sm font-semibold"
            >
              View on Solana Explorer →
            </a>
          </div>
        )}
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

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-sm text-gray-300 mb-1">{label}</span>
      {children}
    </label>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-2">
      <dt className="text-gray-400 w-20 shrink-0">{k}</dt>
      <dd className="font-mono break-all">{v}</dd>
    </div>
  );
}
