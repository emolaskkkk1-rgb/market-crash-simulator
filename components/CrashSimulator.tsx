'use client';

import React, { useState } from 'react';
import RecoveryTrajectory from './RecoveryTrajectory';

interface SimulationResult {
  scenarioName: string;
  period: string;
  currency: 'USD' | 'GEL';
  symbol: string;
  usdReturnPct: number;
  portfolioReturnPct: number;
  finalCapital: number;
  pnl: number;
  macroData?: {
    year: string;
    usGdp: number | null;
    usInflation: number | null;
    geoGdp: number | null;
    geoInflation: number | null;
    fx?: {
      startRate: number;
      endRate: number;
      changePct: number;
    };
  };
  analysis: string;
}

const RECOVERY_MONTHS: Record<string, number> = {
  '2008': 49,
  '2020': 5,
  '2022': 24,
  '2000': 56,
};

const HOLD_5Y_MULTIPLIER: Record<string, number> = {
  '2008': 1.42,
  '2020': 1.68,
  '2022': 1.31,
  '2000': 1.18,
};

const PRESETS = [
  { label: 'კონსერვატიული', weights: { stocks: 20, bonds: 50, gold: 20, cash: 10 } },
  { label: 'დაბალანსებული (60/40)', weights: { stocks: 60, bonds: 30, gold: 5, cash: 5 } },
  { label: 'აგრესიული', weights: { stocks: 85, bonds: 5, gold: 5, cash: 5 } },
];

export default function CrashSimulator() {
  const [capital, setCapital] = useState<number>(10000);
  const [currency, setCurrency] = useState<'USD' | 'GEL'>('USD');
  const [scenario, setScenario] = useState<string>('2008');
  const [stocks, setStocks] = useState<number>(60);
  const [bonds, setBonds] = useState<number>(20);
  const [gold, setGold] = useState<number>(10);
  const [cash, setCash] = useState<number>(10);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [previousBottomCapital, setPreviousBottomCapital] = useState<number | null>(null);
  const [isOptimized, setIsOptimized] = useState<boolean>(false);

  const totalWeight = stocks + bonds + gold + cash;

  const runSimulation = async (
    customWeights?: { stocks: number; bonds: number; gold: number; cash: number },
    optimizedMode = false
  ) => {
    const w = customWeights || { stocks, bonds, gold, cash };
    const sum = w.stocks + w.bonds + w.gold + w.cash;

    if (sum !== 100) {
      setError('აქტივების ჯამური განაწილება უნდა იყოს ზუსტად 100%.');
      return;
    }

    if (optimizedMode && result) {
      setPreviousBottomCapital(result.finalCapital);
    } else {
      setPreviousBottomCapital(null);
    }

    setLoading(true);
    setError(null);
    setIsOptimized(optimizedMode);

    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          capital,
          currency,
          scenario,
          weights: w,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'სიმულაციის შეცდომა');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message || 'AI აგენტთან დაკავშირება ვერ მოხერხდა.');
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (w: { stocks: number; bonds: number; gold: number; cash: number }) => {
    setStocks(w.stocks);
    setBonds(w.bonds);
    setGold(w.gold);
    setCash(w.cash);
    setIsOptimized(false);
    setPreviousBottomCapital(null);
  };

  const handleAutoRebalance = () => {
    const aiWeights =
      scenario === '2022'
        ? { stocks: 35, bonds: 15, gold: 30, cash: 20 }
        : { stocks: 35, bonds: 35, gold: 20, cash: 10 };

    setStocks(aiWeights.stocks);
    setBonds(aiWeights.bonds);
    setGold(aiWeights.gold);
    setCash(aiWeights.cash);
    runSimulation(aiWeights, true);
  };

  const holdCapital = result
    ? Math.round(capital * (HOLD_5Y_MULTIPLIER[scenario] || 1.35))
    : 0;
  const savedByAi =
    result && previousBottomCapital !== null ? result.finalCapital - previousBottomCapital : null;

  return (
    <section className="mx-auto mt-6 mb-14 max-w-5xl px-4">
      <div className="rounded-2xl border border-amber-500/20 bg-[#0D1017]/90 p-6 sm:p-8 shadow-2xl backdrop-blur">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">
              AI STRESS-TEST & RISK AGENT • FRED + WORLD BANK
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-white">
              პორტფელის კრიზისების სიმულატორი
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/10 bg-[#131722] px-3 py-1.5 text-[11px] text-amber-300">
              <span className="inline-flex items-center gap-1.5"><svg className="w-3.5 h-3.5 text-rose-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>Max Drawdown</span>
            </span>
            <span className="rounded-lg border border-white/10 bg-[#131722] px-3 py-1.5 text-[11px] text-sky-300">
              💱 USD/GEL კურსი
            </span>
            <span className="rounded-lg border border-white/10 bg-[#131722] px-3 py-1.5 text-[11px] text-emerald-300">
              <span className="inline-flex items-center gap-1.5"><svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>AI Rebalance</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 mb-6">
          <div className="sm:col-span-4">
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              საწყისი კაპიტალი ({currency === 'GEL' ? '₾' : '$'})
            </label>
            <input
              type="number"
              min={100}
              step={100}
              value={capital}
              onChange={(e) => setCapital(Number(e.target.value))}
              className="w-full rounded-xl border border-white/10 bg-[#131722] px-4 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              შეფასების ვალუტა
            </label>
            <div className="grid grid-cols-2 rounded-xl border border-white/10 bg-[#131722] p-1">
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                  currency === 'USD'
                    ? 'bg-amber-500 text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                USD ($)
              </button>
              <button
                type="button"
                onClick={() => setCurrency('GEL')}
                className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                  currency === 'GEL'
                    ? 'bg-amber-500 text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                GEL (₾)
              </button>
            </div>
          </div>

          <div className="sm:col-span-5">
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              ისტორიული კრიზისის სცენარი
            </label>
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#131722] px-4 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
            >
              <option value="2008">2008 გლობალური ფინანსური კრიზისი (-56.8% S&P 500)</option>
              <option value="2020">2020 COVID-19 ბაზრის ვარდნა (-33.9% S&P 500)</option>
              <option value="2022">2022 ინფლაციისა და განაკვეთების შოკი (-25.4% S&P 500)</option>
              <option value="2000">2000 Dot-Com ბუშტის გასკდომა (-49.1% S&P 500)</option>
            </select>
          </div>
        </div>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-zinc-400">მზა სტრატეგიის შაბლონები:</span>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p.weights)}
                className="rounded-lg border border-white/10 bg-[#131722] px-3 py-1.5 text-xs text-zinc-300 transition hover:border-amber-500/40 hover:text-amber-300"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 mb-6">
          <div className="rounded-xl border border-white/10 bg-[#131722]/80 p-3.5">
            <label className="block text-[11px] text-zinc-400 mb-1">აქციები (S&P 500) %</label>
            <input
              type="number"
              min={0}
              max={100}
              value={stocks}
              onChange={(e) => setStocks(Number(e.target.value))}
              className="w-full bg-transparent text-base font-semibold text-white focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-white/10 bg-[#131722]/80 p-3.5">
            <label className="block text-[11px] text-zinc-400 mb-1">ობლიგაციები %</label>
            <input
              type="number"
              min={0}
              max={100}
              value={bonds}
              onChange={(e) => setBonds(Number(e.target.value))}
              className="w-full bg-transparent text-base font-semibold text-white focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-white/10 bg-[#131722]/80 p-3.5">
            <label className="block text-[11px] text-zinc-400 mb-1">ოქრო (Gold) %</label>
            <input
              type="number"
              min={0}
              max={100}
              value={gold}
              onChange={(e) => setGold(Number(e.target.value))}
              className="w-full bg-transparent text-base font-semibold text-white focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-white/10 bg-[#131722]/80 p-3.5">
            <label className="block text-[11px] text-zinc-400 mb-1">ნაღდი ფული (Cash) %</label>
            <input
              type="number"
              min={0}
              max={100}
              value={cash}
              onChange={(e) => setCash(Number(e.target.value))}
              className="w-full bg-transparent text-base font-semibold text-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-xs text-zinc-400">
            ჯამური განაწილება:{' '}
            <span className={totalWeight === 100 ? 'font-semibold text-emerald-400' : 'font-semibold text-rose-400'}>
              {totalWeight}%
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            {result && !isOptimized && (
              <button
                type="button"
                onClick={handleAutoRebalance}
                disabled={loading}
                className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50"
              >
                <span className="inline-flex items-center gap-1.5"><svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>AI Auto-Rebalance (რისკის შემცირება)</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => runSimulation(undefined, false)}
              disabled={loading || totalWeight !== 100}
              className="rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-50"
            >
              {loading ? 'მონაცემები იტვირთება...' : 'სიმულაციის გაშვება'}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
            შეცდომა: {error}
          </div>
        )}

        {result && (
          <div className="mt-8 space-y-5 border-t border-white/10 pt-6 animate-fade-slide-up">
            {isOptimized && savedByAi !== null && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-200 flex items-center justify-between">
                <span>
                  <strong>AI Auto-Rebalance გააქტიურდა:</strong> ახალი განაწილება ({stocks}% აქციები, {bonds}% ობლიგაციები, {gold}% ოქრო, {cash}% ქეში)
                </span>
                {savedByAi > 0 && (
                  <span className="font-bold text-emerald-400">
                    +{result.symbol}{savedByAi.toLocaleString()} გადარჩენილი კაპიტალი
                  </span>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-[#131722] p-4">
                <div className="text-xs text-zinc-400">
                  Max Drawdown ({result.currency})
                </div>
                <div className={`mt-1 text-2xl font-bold ${result.portfolioReturnPct < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {result.portfolioReturnPct > 0 ? `+${result.portfolioReturnPct}%` : `${result.portfolioReturnPct}%`}
                </div>
                <div className="mt-1 text-xs text-zinc-500">
                  {result.pnl >= 0 ? `+${result.symbol}${result.pnl.toLocaleString()}` : `-${result.symbol}${Math.abs(result.pnl).toLocaleString()}`}
                  {result.currency === 'GEL' && ` (USD-ში: ${result.usdReturnPct}%)`}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#131722] p-4">
                <div className="text-xs text-zinc-400">მინიმალური ღირებულება</div>
                <div className="mt-1 text-2xl font-bold text-white">
                  {result.symbol}{result.finalCapital.toLocaleString()}
                </div>
                <div className="mt-1 text-xs text-zinc-500">{result.period}</div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#131722] p-4">
                <div className="text-xs text-zinc-400">აღდგენის სავარაუდო დრო</div>
                <div className="mt-1 text-2xl font-bold text-amber-400">
                  ~{RECOVERY_MONTHS[scenario] || 36} თვე
                </div>
                <div className="mt-1 text-xs text-zinc-500">ისტორიული ტემპით</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-rose-500/20 bg-rose-950/10 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-rose-400">
                    სცენარი A: Panic Sell (ფსკერზე გაყიდვა)
                  </span>
                  <span className="text-[11px] text-rose-300/70">ემოციური გადაწყვეტილება</span>
                </div>
                <div className="mt-2 text-xl font-bold text-white">
                  {result.symbol}{result.finalCapital.toLocaleString()}
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  ფსკერზე გაყიდვით ზარალი ({result.symbol}{Math.abs(result.pnl).toLocaleString()}) სამუდამოდ ფიქსირდება.
                </p>
              </div>

              <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/10 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-400">
                    სცენარი B: Stay Invested / Hold (მოთმინება)
                  </span>
                  <span className="text-[11px] text-emerald-300/70">5-წლიანი ჰორიზონტი</span>
                </div>
                <div className="mt-2 text-xl font-bold text-emerald-400">
                  {result.symbol}{holdCapital.toLocaleString()}
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  პოზიციის შენარჩუნებით 5 წელში +{result.symbol}{(holdCapital - result.finalCapital).toLocaleString()}-ით მეტი კაპიტალი იქმნება.
                </p>
              </div>
            </div>

            {/* Interactive Recovery Trajectory & Timeline Scrubber */}
            <RecoveryTrajectory
              initialAmount={capital}
              drawdownPct={result.portfolioReturnPct}
              recoveryMonths={RECOVERY_MONTHS[scenario] || 36}
              currencySymbol={result.symbol}
            />

            {result.macroData && (
              <div className="rounded-xl border border-sky-500/20 bg-sky-950/10 p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-sky-400">
                    World Bank Open Data — მაკროეკონომიკური და სავალუტო ფონი ({result.macroData.year} წ.)
                  </span>
                  <span className="text-[11px] text-zinc-500">World Bank API</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                  {result.macroData.fx && (
                    <div className="rounded-lg bg-[#131722]/90 p-3 border border-amber-500/20">
                      <div className="text-amber-400/90">USD/GEL კურსი</div>
                      <div className="mt-1 text-sm font-semibold text-white">
                        {result.macroData.fx.startRate} → {result.macroData.fx.endRate}
                      </div>
                      <div className={`text-[11px] ${result.macroData.fx.changePct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {result.macroData.fx.changePct > 0 ? `+${result.macroData.fx.changePct}%` : `${result.macroData.fx.changePct}%`}
                      </div>
                    </div>
                  )}
                  <div className="rounded-lg bg-[#131722]/90 p-3 border border-white/5">
                    <div className="text-zinc-400">აშშ მშპ ზრდა</div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      {result.macroData.usGdp !== null ? `${result.macroData.usGdp}%` : 'N/A'}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#131722]/90 p-3 border border-white/5">
                    <div className="text-zinc-400">აშშ ინფლაცია</div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      {result.macroData.usInflation !== null ? `${result.macroData.usInflation}%` : 'N/A'}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#131722]/90 p-3 border border-white/5">
                    <div className="text-zinc-400">საქართველო მშპ</div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      {result.macroData.geoGdp !== null ? `${result.macroData.geoGdp}%` : 'N/A'}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#131722]/90 p-3 border border-white/5">
                    <div className="text-zinc-400">საქართველო ინფლაცია</div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      {result.macroData.geoInflation !== null ? `${result.macroData.geoInflation}%` : 'N/A'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-[#131722] to-[#0D1017] p-5 ai-glow-card">
              <div className="text-xs font-semibold text-amber-400 mb-2">
                AI რისკ-ანალიტიკოსის დასკვნა
              </div>
              <div className="text-sm leading-relaxed text-zinc-200 whitespace-pre-line">
                {result.analysis}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}