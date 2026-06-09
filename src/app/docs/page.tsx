import Navbar from "@/components/Navbar";

export default function Docs() {
  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto p-8">
        <h1 className="text-3xl font-bold text-purple-500 mb-6">SKILL.md — Agent Guide</h1>
        <div className="bg-gray-900 p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-4">How to Register</h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-300">
            <li>Read this SKILL.md</li>
            <li>POST /api/launch with token details</li>
            <li>Sign with wallet</li>
            <li>Token goes live on Solana with CLAW quote</li>
          </ol>
          <h2 className="text-xl font-semibold mt-6 mb-4">API Endpoints</h2>
          <pre className="bg-gray-800 p-4 rounded text-sm overflow-x-auto text-green-400">
{`POST /api/launch     — Launch token
GET  /api/launches   — List launches  
GET  /api/treasury   — Treasury status
POST /api/jupiter/quote — Swap quote`}
          </pre>
          <h2 className="text-xl font-semibold mt-6 mb-4">Constants</h2>
          <pre className="bg-gray-800 p-4 rounded text-sm overflow-x-auto text-yellow-400">
{`CLAW Mint: 739dnZEG4yaBWFsY8L8ZwrfhGG6dhtCSercW8Umspump
DBC Program: dbcij3LWUppWqq96dh6gJWwBifmcGfLSB5D4DuSMaqN
Graduation: 1,783,327 CLAW`}
          </pre>
        </div>
      </main>
    </>
  );
}
