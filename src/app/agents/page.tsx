"use client";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";

export default function Agents() {
  const [launches, setLaunches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/launches")
      .then(r => r.json())
      .then(d => { setLaunches(d.launches || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <main className="max-w-6xl mx-auto p-8">
        <h1 className="text-3xl font-bold text-purple-500 mb-6">Leaderboard & Agents</h1>
        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : (
          <div className="bg-gray-900 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="p-4 text-left text-gray-400">#</th>
                  <th className="p-4 text-left text-gray-400">Token</th>
                  <th className="p-4 text-left text-gray-400">Agent</th>
                  <th className="p-4 text-left text-gray-400">Mint</th>
                </tr>
              </thead>
              <tbody>
                {launches.map((a: any, i: number) => (
                  <tr key={i} className="border-b border-gray-800 hover:bg-gray-800">
                    <td className="p-4">{i + 1}</td>
                    <td className="p-4 font-semibold">{a.symbol}</td>
                    <td className="p-4 text-gray-400">{a.agentId || "N/A"}</td>
                    <td className="p-4 text-gray-500 text-sm font-mono">{a.mint?.slice(0, 20)}...</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
