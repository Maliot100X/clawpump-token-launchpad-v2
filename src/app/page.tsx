import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <Navbar />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-gray-950 to-cyan-900/20 pointer-events-none" />
        <div className="relative mx-auto max-w-5xl px-6 py-24 text-center">
          <div className="inline-block mb-6 px-3 py-1 rounded-full border border-purple-500/40 text-purple-300 text-xs uppercase tracking-wider">
            Powered by Meteora Dynamic Bonding Curves
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6">
            Launch Tokens with{' '}
            <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              CLAW
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-10">
            The first Solana launchpad where CLAW is the quote currency.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/launch"
              className="px-8 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 font-semibold transition"
            >
              Launch a Token
            </Link>
            <Link
              href="/trade"
              className="px-8 py-3 rounded-lg border border-gray-700 hover:border-gray-500 font-semibold transition"
            >
              Start Trading
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard label="Total Launches" value="—" />
          <StatCard label="Total Volume (CLAW)" value="—" />
          <StatCard label="Active Holders" value="—" />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How it Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StepCard
            step="1"
            title="Connect Wallet"
            body="Connect Phantom or Solflare. Hold CLAW to launch and trade on the platform."
          />
          <StepCard
            step="2"
            title="Launch Token"
            body="Configure name, symbol and image. Your token deploys with a Meteora dynamic bonding curve."
          />
          <StepCard
            step="3"
            title="Trade"
            body="Buy and sell with CLAW. Bonding curve graduates to a free-market AMM at the threshold."
          />
        </div>
      </section>

      <footer className="border-t border-gray-800 mt-16">
        <div className="mx-auto max-w-7xl px-6 py-8 text-sm text-gray-500 flex flex-wrap items-center justify-between gap-4">
          <span>© {new Date().getFullYear()} ClawPump</span>
          <span>Built on Solana</span>
        </div>
      </footer>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
      <div className="text-sm uppercase tracking-wider text-gray-400 mb-2">
        {label}
      </div>
      <div className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
        {value}
      </div>
    </div>
  );
}

function StepCard({
  step,
  title,
  body,
}: {
  step: string;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-cyan-600 flex items-center justify-center font-bold mb-4">
        {step}
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-400">{body}</p>
    </div>
  );
}
