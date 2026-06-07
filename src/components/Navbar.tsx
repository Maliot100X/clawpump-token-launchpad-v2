'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';

const WalletMultiButton = dynamic(
  () =>
    import('@solana/wallet-adapter-react-ui').then(
      (mod) => mod.WalletMultiButton
    ),
  { ssr: false }
);

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-gray-900/90 backdrop-blur border-b border-gray-800 text-white">
      <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl font-extrabold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
            ClawPump
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link
            href="/launch"
            className="text-gray-300 hover:text-white transition-colors"
          >
            Launch
          </Link>
          <Link
            href="/trade"
            className="text-gray-300 hover:text-white transition-colors"
          >
            Trade
          </Link>
          <Link
            href="/portfolio"
            className="text-gray-300 hover:text-white transition-colors"
          >
            Portfolio
          </Link>
        </div>

        <div>
          <WalletMultiButton
            style={{
              backgroundColor: '#7c3aed',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              height: '40px',
              lineHeight: '40px',
              padding: '0 1rem',
            }}
          />
        </div>
      </div>
    </nav>
  );
}
