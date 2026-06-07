'use client';

import { useEffect, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import {
  LAMPORTS_PER_SOL,
  PublicKey,
  ParsedAccountData,
} from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddress } from '@solana/spl-token';
import Navbar from '@/components/Navbar';
import { CLAW_MINT } from '@/lib/constants';

interface TokenHolding {
  mint: string;
  amount: number;
  decimals: number;
}

interface LaunchEntry {
  id: string;
  mint: string;
  name: string;
  symbol: string;
  imageUrl: string;
  agentId: string;
  createdAt: string;
}

export default function PortfolioPage() {
  const { connection } = useConnection();
  const { publicKey } = useWallet();

  const [solBalance, setSolBalance] = useState<number | null>(null);
  const [clawBalance, setClawBalance] = useState<number | null>(null);
  const [tokens, setTokens] = useState<TokenHolding[]>([]);
  const [launches, setLaunches] = useState<LaunchEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!publicKey) {
        setSolBalance(null);
        setClawBalance(null);
        setTokens([]);
        setLaunches([]);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const sol = await connection.getBalance(publicKey);
        if (cancelled) return;
        setSolBalance(sol / LAMPORTS_PER_SOL);

        try {
          const clawAta = await getAssociatedTokenAddress(
            new PublicKey(CLAW_MINT),
            publicKey
          );
          const clawInfo = await connection.getTokenAccountBalance(clawAta);
          if (!cancelled) setClawBalance(clawInfo.value.uiAmount ?? 0);
        } catch {
          if (!cancelled) setClawBalance(0);
        }

        const accounts = await connection.getParsedTokenAccountsByOwner(
          publicKey,
          { programId: TOKEN_PROGRAM_ID }
        );
        if (cancelled) return;
        const holdings: TokenHolding[] = accounts.value
          .map((acc) => {
            const data = acc.account.data as ParsedAccountData;
            const info = data.parsed?.info;
            const mint: string = info?.mint ?? '';
            const tokenAmount = info?.tokenAmount;
            const uiAmount: number = tokenAmount?.uiAmount ?? 0;
            const decimals: number = tokenAmount?.decimals ?? 0;
            return { mint, amount: uiAmount, decimals };
          })
          .filter((h) => h.amount > 0 && h.mint && h.mint !== CLAW_MINT);
        setTokens(holdings);

        try {
          const lr = await fetch('/api/launches');
          if (lr.ok) {
            const all = (await lr.json()) as LaunchEntry[];
            const mine = Array.isArray(all)
              ? all.filter((l) => l.agentId === publicKey.toBase58())
              : [];
            if (!cancelled) setLaunches(mine);
          }
        } catch {
          // ignore launches failure
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unknown error');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [connection, publicKey]);

  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <Navbar />
      <div className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-4xl font-bold mb-2">Portfolio</h1>
        <p className="text-gray-400 mb-8">
          On-chain balances and launches for your wallet.
        </p>

        {!publicKey && (
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-8 text-center">
            <p className="text-gray-400">
              Connect a wallet to view your portfolio.
            </p>
          </div>
        )}

        {publicKey && (
          <>
            <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4 mb-6">
              <div className="text-xs uppercase text-gray-400 mb-1">Wallet</div>
              <div className="font-mono text-sm break-all">
                {publicKey.toBase58()}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <BalanceCard
                label="SOL"
                value={
                  solBalance === null
                    ? loading
                      ? 'Loading…'
                      : '—'
                    : `${solBalance.toFixed(4)} SOL`
                }
              />
              <BalanceCard
                label="CLAW"
                value={
                  clawBalance === null
                    ? loading
                      ? 'Loading…'
                      : '—'
                    : `${clawBalance.toLocaleString()} CLAW`
                }
              />
            </div>

            {error && (
              <div className="text-red-400 text-sm bg-red-900/20 border border-red-900/50 rounded p-3 mb-6">
                {error}
              </div>
            )}

            <section className="mb-10">
              <h2 className="text-2xl font-semibold mb-3">Tokens Held</h2>
              {tokens.length === 0 ? (
                <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 text-gray-400 text-sm">
                  {loading ? 'Loading…' : 'No SPL tokens with non-zero balance.'}
                </div>
              ) : (
                <div className="rounded-xl border border-gray-800 bg-gray-900/50 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-900 text-gray-400 uppercase text-xs">
                      <tr>
                        <th className="text-left px-4 py-2">Mint</th>
                        <th className="text-right px-4 py-2">Amount</th>
                        <th className="text-right px-4 py-2">Decimals</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tokens.map((t) => (
                        <tr key={t.mint} className="border-t border-gray-800">
                          <td className="px-4 py-2 font-mono text-xs break-all">
                            {t.mint}
                          </td>
                          <td className="px-4 py-2 text-right">
                            {t.amount.toLocaleString()}
                          </td>
                          <td className="px-4 py-2 text-right text-gray-400">
                            {t.decimals}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">Launch History</h2>
              {launches.length === 0 ? (
                <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 text-gray-400 text-sm">
                  {loading ? 'Loading…' : 'No launches from this wallet yet.'}
                </div>
              ) : (
                <ul className="space-y-3">
                  {launches.map((l) => (
                    <li
                      key={l.id}
                      className="rounded-xl border border-gray-800 bg-gray-900/50 p-4 flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-semibold">
                          {l.name}{' '}
                          <span className="text-gray-400">({l.symbol})</span>
                        </div>
                        <div className="font-mono text-xs text-gray-500 break-all">
                          {l.mint}
                        </div>
                      </div>
                      <a
                        href={`https://explorer.solana.com/address/${l.mint}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-300 hover:text-cyan-200 text-sm whitespace-nowrap"
                      >
                        Explorer →
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function BalanceCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
      <div className="text-sm uppercase tracking-wider text-gray-400 mb-2">
        {label}
      </div>
      <div className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
        {value}
      </div>
    </div>
  );
}
