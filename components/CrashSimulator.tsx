"use client";

import { useState } from "react";

interface SimulationResult {
  scenario: string;
  period: string;
  maxDrawdownPercent: number;
  dollarChange: number;
  lowestValue: number;
  recoveryMonths: number;
  aiAnalysis: string;
  metadata: {
    source: string;
    sourceUrl: string;
    sp500Latest: number | null;
    sp500Date: string;
    analyzedAt: string;
  };
}

export default function CrashSimulator() {
  const [amount, setAmount] = useState<number>(10000);
  const [stocks, setStocks] = useState<number>(60);
  const [bonds, setBonds] = useState<number>(20);
  const [gold, setGold] = useState<number>(10);
  const [cash, setCash] = useState<number>(10);
  const [scenario, setScenario] = useState<string>("2008_gfc");

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const totalPercent = stocks + bonds + gold + cash;

  async function handleSimulate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (totalPercent !== 100) {
      setError(`პორტფელის ჯამი უნდა იყოს ზუსტად 100% (ამჟამად არის ${totalPercent}%).`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, stocks, bonds, gold, cash, scenario }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "მოხდა შეცდომა სიმულაციისას.");
      }

      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "ქსელის შეცდომა.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="simulator"
      className="w-full max-w-4xl mx-auto my-12 p-6 md:p-8 rounded-2xl border border-zinc-800 bg-zinc-950/90 text-zinc-100 shadow-2xl"
    >
      <div className="mb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
          AI Stress-Test &amp; Risk Agent
        </span>
        <h2 className="text-2xl md:text-3xl font-bold mt-1">
          პორტფელის კრიზისების სიმულატორი
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          აირჩიე აქტივების განაწილება და კრიზისის სცენარი — AI აგენტი გამოთვლის Max Drawdown-ს და
          მოგცემს რისკის შეფასებას FRED-ის რეალურ მონაცემებზე დაყრდნობით.
        </p>
      </div>

      <form onSubmit={handleSimulate} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-zinc-300 mb-1">საწყისი კაპიტალი ($)</label>
            <input
              type="number"
              min={100}
              step={100}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-white focus:outline-none focus:border-amber-400"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-300 mb-1">ისტორიული კრიზისის სცენარი</label>
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-white focus:outline-none focus:border-amber-400"
            >
              <option value="2008_gfc">2008 გლობალური ფინანსური კრიზისი (-56.8% S&amp;P 500)</option>
              <option value="2020_covid">2020 COVID-19 პანდემიური შოკი (-33.9% S&amp;P 500)</option>
              <option value="2022_inflation">2022 ინფლაცია და განაკვეთების ზრდა (-25.4% S&amp;P 500)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800">
            <label className="block text-xs text-zinc-400">აქციები (S&amp;P 500) %</label>
            <input
              type="number"
              min={0}
              max={100}
              value={stocks}
              onChange={(e) => setStocks(Number(e.target.value))}
              className="w-full mt-1 bg-transparent text-lg font-bold text-white focus:outline-none"
            />
          </div>

          <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800">
            <label className="block text-xs text-zinc-400">ობლიგაციები %</label>
            <input
              type="number"
              min={0}
              max={100}
              value={bonds}
              onChange={(e) => setBonds(Number(e.target.value))}
              className="w-full mt-1 bg-transparent text-lg font-bold text-white focus:outline-none"
            />
          </div>

          <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800">
            <label className="block text-xs text-zinc-400">ოქრო (Gold) %</label>
            <input
              type="number"
              min={0}
              max={100}
              value={gold}
              onChange={(e) => setGold(Number(e.target.value))}
              className="w-full mt-1 bg-transparent text-lg font-bold text-white focus:outline-none"
            />
          </div>

          <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800">
            <label className="block text-xs text-zinc-400">ნაღდი ფული (Cash) %</label>
            <input
              type="number"
              min={0}
              max={100}
              value={cash}
              onChange={(e) => setCash(Number(e.target.value))}
              className="w-full mt-1 bg-transparent text-lg font-bold text-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm">
            ჯამური განაწილება:{" "}
            <span
              className={`font-bold ${
                totalPercent === 100 ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {totalPercent}%
            </span>{" "}
            {totalPercent !== 100 && "(უნდა იყოს 100%)"}
          </div>

          <button
            type="submit"
            disabled={loading || totalPercent !== 100}
            className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-bold transition cursor-pointer"
          >
            {loading ? "AI აგენტი აანალიზებს..." : "სიმულაციის გაშვება"}
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-6 p-4 rounded-xl border border-rose-500/40 bg-rose-950/40 text-rose-200 text-sm">
          <strong>შეცდომა:</strong> {error}
        </div>
      )}

      {result && (
        <div className="mt-8 space-y-6 border-t border-zinc-800 pt-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
              <div className="text-xs text-zinc-400">Max Drawdown (ვარდნა)</div>
              <div className="text-2xl font-bold text-rose-400 mt-1">
                {result.maxDrawdownPercent}%
              </div>
              <div className="text-xs text-zinc-400 mt-1">
                ${result.dollarChange.toLocaleString()}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
              <div className="text-xs text-zinc-400">მინიმალური ღირებულება</div>
              <div className="text-2xl font-bold text-amber-400 mt-1">
                ${result.lowestValue.toLocaleString()}
              </div>
              <div className="text-xs text-zinc-400 mt-1">{result.period}</div>
            </div>

            <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
              <div className="text-xs text-zinc-400">აღდგენის სავარაუდო დრო</div>
              <div className="text-2xl font-bold text-emerald-400 mt-1">
                ~{result.recoveryMonths} თვე
              </div>
              <div className="text-xs text-zinc-400 mt-1">ისტორიული ტემპით</div>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-zinc-900/90 border border-amber-500/30">
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2">
              AI რისკ-ანალიტიკოსის დასკვნა
            </div>
            <div className="text-sm text-zinc-200 whitespace-pre-line leading-relaxed">
              {result.aiAnalysis}
            </div>
          </div>

          <div className="text-xs text-zinc-500 flex flex-col sm:flex-row sm:justify-between gap-1">
            <span>
              წყარო:{" "}
              <a
                href={result.metadata.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-zinc-300"
              >
                {result.metadata.source}
              </a>
              {result.metadata.sp500Latest &&
                ` (S&P 500: ${result.metadata.sp500Latest} — ${result.metadata.sp500Date})`}
            </span>
            <span>განახლდა: {new Date(result.metadata.analyzedAt).toLocaleString("ka-GE")}</span>
          </div>
        </div>
      )}
    </section>
  );
}
