import React from 'react';
import Link from 'next/link';
import CrashSimulator from '@/components/CrashSimulator';
import MacroCharts from '@/components/MacroCharts';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#07090E] text-zinc-100 selection:bg-amber-500/30 selection:text-amber-200">
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="pointer-events-none fixed top-0 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-amber-500/10 blur-[140px]" />

      <header className="relative z-10 border-b border-white/[0.07] bg-[#07090E]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 font-mono text-sm font-bold text-amber-400">
              MCS
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight text-white">
                Market Crash Simulator
              </div>
              <div className="text-[11px] text-zinc-500">
                FRED & World Bank AI Stress-Testing Lab
              </div>
            </div>
          </Link>

          <Link
            href="/research"
            className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-medium text-amber-300 transition hover:bg-amber-500/20"
          >
            კვლევა (15 კითხვა) →
          </Link>
        </div>
      </header>

      <main className="relative z-10 pb-12">
        <CrashSimulator />
        <MacroCharts />
      </main>
    </div>
  );
}
