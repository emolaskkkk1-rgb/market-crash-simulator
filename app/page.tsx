import React from 'react';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import CrashSimulator from '@/components/CrashSimulator';
import MacroCharts from '@/components/MacroCharts';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#07090E] text-zinc-100 selection:bg-amber-500/30">
      {/* Subtle FinTech Grid Background */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(245,158,11,0.12),transparent_70%)]" />

      {/* Top Navigation with Brand Logo */}
      <header className="relative z-10 border-b border-white/[0.07] bg-[#07090E]/80 backdrop-blur-md sticky top-0">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <Link href="/" className="transition hover:opacity-90">
            <BrandLogo size={36} />
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <a
              href="#simulator"
              className="hidden sm:inline-flex rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-white transition"
            >
              სიმულატორი
            </a>
            <a
              href="#macro"
              className="hidden sm:inline-flex rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-white transition"
            >
              მაკრო რუკა
            </a>
            <Link
              href="/research"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20"
            >
              <span>📊 კვლევა (15)</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Compact Visual Hero Section (Minimal Text, High Visual Impact) */}
      <main className="relative z-10 pt-10 sm:pt-14">
        <section className="mx-auto max-w-5xl px-4 text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-[11px] font-medium text-zinc-300 mb-4">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>FRED • WORLD BANK • GEMINI AI</span>
          </div>

          <h1 className="mx-auto max-w-3xl text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
            გამოსცადე პორტფელი{' '}
            <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 bg-clip-text text-transparent">
              ისტორიულ კრიზისებში
            </span>
          </h1>

          {/* 3 Visual KPI Pills instead of long paragraph */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0D1017] px-4 py-2 text-xs">
              <span className="font-mono font-bold text-rose-400">-56.8%</span>
              <span className="text-zinc-400">2008 შოკი</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0D1017] px-4 py-2 text-xs">
              <span className="font-mono font-bold text-sky-400">USD / GEL</span>
              <span className="text-zinc-400">ცოცხალი კურსი</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0D1017] px-4 py-2 text-xs">
              <span className="font-mono font-bold text-emerald-400"><span className="inline-flex items-center gap-1"><svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"/></svg>AI</span></span>
              <span className="text-zinc-400">Auto-Rebalance</span>
            </div>
          </div>
        </section>

        {/* Interactive Stress-Test Simulator */}
        <div id="simulator">
          <CrashSimulator />
        </div>

        {/* Interactive Global Macro Explorer */}
        <div id="macro">
          <MacroCharts />
        </div>
      </main>

      {/* Clean Compact Footer */}
      <footer className="relative z-10 border-t border-white/[0.07] bg-[#07090E] py-8">
        <div className="mx-auto flex max-w-5xl flex-col sm:flex-row items-center justify-between gap-4 px-4 text-xs text-zinc-500">
          <BrandLogo size={28} />
          <div className="flex flex-wrap items-center gap-4">
            <span>წყაროები: FRED • World Bank Open Data • OWID</span>
            <Link href="/research" className="text-amber-400 hover:underline">
              მომხმარებელთა კვლევა →
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}