'use client';

import React, { useState } from 'react';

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

  const totalWeight = stocks + bonds + gold + cash;

  const handleSimulate = async () => {
    if (totalWeight !== 100) {
      setError('აქტივების ჯამური განაწილება უნდა იყოს ზუსტად 100%.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          capital,
          currency,
          scenario,
          weights: { stocks, bonds, gold, cash },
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

  return (
    <section className="mx-auto mt-10 mb-14 max-w-5xl px-4">
      <div className="rounded-2xl border border-amber-500/20 bg-[#0D1017]/90 p-6 sm:p-8 shadow-2xl backdrop-blur">
        <div className="mb-7">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">
            AI STRESS-TEST & RISK AGENT • FRED + WORLD BANK API
          </span>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white">
            პორტფელის კრიზისების სიმულატორი
          </h2>
          <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-zinc-300">
            გამოსცადე შენი დანაზოგი ან საინვესტიციო პორტფელი ბოლო 25 წლის ყველაზე მძიმე ფინანსურ კრიზისებში — რეალური თანხის დაკარგვის გარეშე. აირჩიე ვალუტა (USD ან GEL), მიუთითე კაპიტალი, გაანაწილე აქტივები და AI რისკ-ანალიტიკოსი გაჩვენებს როგორც საბაზრო, ისე სავალუტო რისკის გავლენას.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/5 bg-[#131722]/70 p-3.5">
              <div className="text-xs font-semibold text-amber-400">1. რას დაგითვლის</div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                კრიზისის პიკზე მაქსიმალურ ზარალს (Max Drawdown), კაპიტალის მინიმალურ ნიშნულს, სავალუტო ეფექტსა (USD/GEL) და აღდგენის დროს.
              </p>
            </div>

            <div className="rounded-xl border border-white/5 bg-[#131722]/70 p-3.5">
              <div className="text-xs font-semibold text-sky-400">2. რას ეყრდნობა</div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                FRED-ის ისტორიულ ბაზრის მონაცემებსა და World Bank-ის რეალურ მშპ-ს, ინფლაციისა და გაცვლითი კურსის (PA.NUS.FCRF) სტატისტიკას.
              </p>
            </div>

            <div className="rounded-xl border border-white/5 bg-[#131722]/70 p-3.5">
              <div className="text-xs font-semibold text-emerald-400">3. რისთვის გამოიყენებ</div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                საბაზრო და სავალუტო რისკების წინასწარ შესაფასებლად, პორტფელის უსაფრთხოდ დასაბალანსებლად და პანიკური ნაბიჯების ასარიდებლად.
              </p>
            </div>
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

          <button
            type="button"
            onClick={handleSimulate}
            disabled={loading || totalWeight !== 100}
            className="rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-50"
          >
            {loading ? 'მონაცემები იტვირთება...' : 'სიმულაციის გაშვება'}
          </button>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
            შეცდომა: {error}
          </div>
        )}

        {result && (
          <div className="mt-8 space-y-5 border-t border-white/10 pt-6">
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

            {result.macroData && (
              <div className="rounded-xl border border-sky-500/20 bg-sky-950/10 p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-sky-400">
                    World Bank Open Data — მაკროეკონომიკური და სავალუტო ფონი ({result.macroData.year} წ.)
                  </span>
                  <span className="text-[11px] text-zinc-500">PA.NUS.FCRF • NY.GDP • FP.CPI</span>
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

            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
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
