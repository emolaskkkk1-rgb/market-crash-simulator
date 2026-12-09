'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';

type FormState = {
  consent: boolean;
  email: string;
  q1_investing: string;
  q2_experience: string;
  q3_assets: string[];
  q4_age: string;
  q5_last_thought: string;
  q6_risk_open: string;
  q7_frequency: string;
  q8_tools: string[];
  q9_gaps: string;
  q10_reaction_30: string;
  q11_confidence: string;
  q12_helpful: string[];
  q13_crises: string[];
  q14_usage: string;
  q15_comment: string;
};

const INITIAL_STATE: FormState = {
  consent: false,
  email: '',
  q1_investing: '',
  q2_experience: '',
  q3_assets: [],
  q4_age: '',
  q5_last_thought: '',
  q6_risk_open: '',
  q7_frequency: '',
  q8_tools: [],
  q9_gaps: '',
  q10_reaction_30: '',
  q11_confidence: '3',
  q12_helpful: [],
  q13_crises: [],
  q14_usage: '',
  q15_comment: '',
};

const STEPS = [
  { id: 1, title: 'პროფილი', subtitle: 'საინვესტიციო გამოცდილება' },
  { id: 2, title: 'პრობლემა', subtitle: 'ვარდნის გამოცდილება' },
  { id: 3, title: 'სიმულაცია', subtitle: 'ქცევა და ფუნქციონალი' },
  { id: 4, title: 'დასრულება', subtitle: 'თანხმობა და კავშირი' },
];

export default function ResearchPage() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<FormState>(INITIAL_STATE);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  // Calculate live answered questions count (out of 15)
  const answeredCount = useMemo(() => {
    let count = 0;
    if (data.q1_investing) count++;
    if (data.q2_experience) count++;
    if (data.q3_assets.length > 0) count++;
    if (data.q4_age) count++;
    if (data.q5_last_thought.trim()) count++;
    if (data.q6_risk_open.trim()) count++;
    if (data.q7_frequency) count++;
    if (data.q8_tools.length > 0) count++;
    if (data.q9_gaps.trim()) count++;
    if (data.q10_reaction_30) count++;
    if (data.q11_confidence) count++;
    if (data.q12_helpful.length > 0) count++;
    if (data.q13_crises.length > 0) count++;
    if (data.q14_usage) count++;
    if (data.q15_comment.trim()) count++;
    return count;
  }, [data]);

  const toggleArrayItem = (
    field: 'q3_assets' | 'q8_tools' | 'q12_helpful' | 'q13_crises',
    value: string
  ) => {
    setData((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists
          ? prev[field].filter((item) => item !== value)
          : [...prev[field], value],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.consent) {
      setStatus('error');
      setErrorMsg('გთხოვთ, მონიშნოთ თანხმობის ველი კვლევის გასაგზავნად.');
      return;
    }

    setStatus('loading');
    setErrorMsg('');

    try {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'შეცდომა მონაცემების შენახვისას');
      }
      setStatus('success');
    } catch (err: any) {
      setStatus('error');
      setErrorMsg(err.message || 'სერვერთან კავშირი ვერ მოხერხდა.');
    }
  };

  return (
    <div className="min-h-screen bg-[#07090E] text-zinc-100 selection:bg-amber-500/30 selection:text-amber-200">
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="pointer-events-none fixed top-0 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-amber-500/10 blur-[140px]" />

      {/* Synchronized Top Header with BrandLogo */}
      <header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#07090E]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 sm:px-6 py-3.5">
          <Link href="/" className="transition hover:opacity-90">
            <BrandLogo size={36} />
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-lg border border-white/10 bg-[#0D1017] px-3 py-1.5 font-mono text-[11px] text-zinc-400">
              <span>პროგრესი:</span>
              <span className="font-bold text-amber-400">{answeredCount}/15</span>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>AI სიმულატორი</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 pt-10 pb-24">
        {/* Compact Visual Hero (Less text, clear metrics) */}
        <section className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/10 px-3.5 py-1 font-mono text-[11px] text-amber-300">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
            USER DISCOVERY & VALIDATION
          </div>

          <h1 className="mx-auto mt-4 max-w-3xl text-2xl font-extrabold tracking-tight text-white sm:text-4xl sm:leading-[1.18]">
            როგორ მოქმედებს ბაზრის ვარდნა{' '}
            <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 bg-clip-text text-transparent">
              ინვესტორის გადაწყვეტილებაზე?
            </span>
          </h1>

          {/* 3 Visual KPI Cards instead of long paragraph */}
          <div className="mx-auto mt-7 grid max-w-2xl grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/10 bg-[#0D1017]/90 p-3.5 backdrop-blur-md">
              <div className="font-mono text-[11px] text-zinc-500">მონაცემთა ბაზა</div>
              <div className="mt-1 font-mono text-xs sm:text-sm font-bold text-sky-400">
                FRED + World Bank
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0D1017]/90 p-3.5 backdrop-blur-md">
              <div className="font-mono text-[11px] text-zinc-500">მთავარი მეტრიკა</div>
              <div className="mt-1 font-mono text-xs sm:text-sm font-bold text-rose-400">
                Max Drawdown
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0D1017]/90 p-3.5 backdrop-blur-md">
              <div className="font-mono text-[11px] text-zinc-500">შევსების დრო</div>
              <div className="mt-1 font-mono text-xs sm:text-sm font-bold text-amber-400">
                ~3 წუთი (15 კითხვა)
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0D111A] shadow-2xl">
            <div className="border-b border-white/10 bg-white/[0.015] px-6 py-5 sm:px-10">
              <div className="grid grid-cols-4 gap-2">
                {STEPS.map((s) => {
                  const active = step === s.id;
                  const completed = step > s.id || status === 'success';
                  return (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => status !== 'success' && setStep(s.id)}
                      className="group text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold transition ${
                            completed
                              ? 'bg-emerald-500 text-zinc-950'
                              : active
                              ? 'bg-amber-400 text-zinc-950'
                              : 'border border-white/15 bg-white/5 text-zinc-500'
                          }`}
                        >
                          {completed ? '✓' : s.id}
                        </span>
                        <span
                          className={`hidden text-xs font-semibold sm:inline ${
                            active ? 'text-white' : 'text-zinc-500'
                          }`}
                        >
                          {s.title}
                        </span>
                      </div>
                      <div
                        className={`mt-2.5 h-1 rounded-full transition-all ${
                          completed
                            ? 'bg-emerald-500'
                            : active
                            ? 'bg-amber-400'
                            : 'bg-white/10'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {status === 'success' ? (
              <div className="px-6 py-16 text-center sm:px-10">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-3xl text-emerald-400">
                  ✓
                </div>
                <h2 className="mt-5 text-2xl font-bold text-white">
                  პასუხები წარმატებით ჩაიწერა!
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
                  მადლობა კვლევაში მონაწილეობისთვის. ახლა შეგიძლიათ თავად გამოსცადოთ ჩვენი AI
                  სიმულატორი.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Link
                    href="/"
                    className="rounded-xl bg-amber-500 px-6 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
                  >
                    AI სიმულატორის გახსნა →
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setData(INITIAL_STATE);
                      setStep(1);
                      setStatus('idle');
                    }}
                    className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10"
                  >
                    ფორმის თავიდან შევსება
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 sm:p-10">
                {step === 1 && (
                  <div className="space-y-7">
                    <div>
                      <h2 className="text-lg font-bold text-white">1. საინვესტიციო პროფილი</h2>
                      <p className="text-xs text-zinc-500">მოკლე ინფორმაცია თქვენი გამოცდილების შესახებ</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        1. ახორციელებთ თუ არა ინვესტიციებს ფინანსურ ბაზრებზე?
                      </label>
                      <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                        {['დიახ, აქტიურად', 'კი, იშვიათად / პასიურად', 'ჯერ არა, მაგრამ ვგეგმავ'].map(
                          (opt) => (
                            <ChoiceButton
                              key={opt}
                              selected={data.q1_investing === opt}
                              onClick={() => setData({ ...data, q1_investing: opt })}
                            >
                              {opt}
                            </ChoiceButton>
                          )
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        2. რამდენხნიანი გამოცდილება გაქვთ ინვესტირებაში?
                      </label>
                      <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {['< 1 წელი', '1–3 წელი', '3–5 წელი', '5+ წელი'].map((opt) => (
                          <ChoiceButton
                            key={opt}
                            selected={data.q2_experience === opt}
                            onClick={() => setData({ ...data, q2_experience: opt })}
                          >
                            {opt}
                          </ChoiceButton>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        3. რომელ აქტივებში აბანდებთ თანხას?{' '}
                        <span className="text-xs text-zinc-500">(შეგიძლიათ აირჩიოთ რამდენიმე)</span>
                      </label>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {[
                          'აშშ-ის აქციები (Stocks)',
                          'ინდექსური ფონდები (ETF / S&P 500)',
                          'კრიპტოვალუტა',
                          'ობლიგაციები / დეპოზიტები',
                          'ოქრო / ნედლეული',
                          'ჯერ არ მაქვს პორტფელი',
                        ].map((asset) => (
                          <ChipButton
                            key={asset}
                            selected={data.q3_assets.includes(asset)}
                            onClick={() => toggleArrayItem('q3_assets', asset)}
                          >
                            {asset}
                          </ChipButton>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        4. ასაკობრივი კატეგორია
                      </label>
                      <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {['18–24', '25–34', '35–44', '45+'].map((age) => (
                          <ChoiceButton
                            key={age}
                            selected={data.q4_age === age}
                            onClick={() => setData({ ...data, q4_age: age })}
                          >
                            {age}
                          </ChoiceButton>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-7">
                    <div>
                      <h2 className="text-lg font-bold text-white">2. ვარდნის გამოცდილება და რისკები</h2>
                      <p className="text-xs text-zinc-500">როგორ იღებთ გადაწყვეტილებებს კრიზისულ მომენტებში</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        5. როდის დაფიქრდით ბოლოს იმაზე, თუ რა მოუვიდოდა თქვენს პორტფელს ბაზრის მკვეთრი ვარდნისას?
                      </label>
                      <input
                        type="text"
                        value={data.q5_last_thought}
                        onChange={(e) => setData({ ...data, q5_last_thought: e.target.value })}
                        placeholder="მაგ: ბოლო კორექციისას, ახალი აქციის ყიდვის წინ, ან 2022 წლის ვარდნისას..."
                        className="mt-2.5 w-full rounded-xl border border-white/10 bg-[#07090E] px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        6. ახლა როგორ აფასებთ პორტფელის რისკს და რა არის ამაში ყველაზე რთული?
                      </label>
                      <textarea
                        rows={3}
                        value={data.q6_risk_open}
                        onChange={(e) => setData({ ...data, q6_risk_open: e.target.value })}
                        placeholder="აღწერეთ მოკლედ..."
                        className="mt-2.5 w-full rounded-xl border border-white/10 bg-[#07090E] px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        7. რამდენად ხშირად გაწუხებთ ბაზრის შესაძლო კორექციის/ვარდნის საკითხი?
                      </label>
                      <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {['ყოველ კვირას', 'თვეში რამდენჯერმე', 'მხოლოდ ვარდნებისას', 'იშვიათად'].map(
                          (freq) => (
                            <ChoiceButton
                              key={freq}
                              selected={data.q7_frequency === freq}
                              onClick={() => setData({ ...data, q7_frequency: freq })}
                            >
                              {freq}
                            </ChoiceButton>
                          )
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        8. რომელ ხელსაწყოებს იყენებთ ანალიზისთვის?{' '}
                        <span className="text-xs text-zinc-500">(აირჩიეთ ერთი ან მეტი)</span>
                      </label>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {[
                          'TradingView',
                          'Yahoo Finance',
                          'Excel / Google Sheets',
                          'საბროკერო აპის სტატისტიკა',
                          'ფინანსური მედია / YouTube',
                          'არ ვიყენებ ხელსაწყოებს',
                        ].map((tool) => (
                          <ChipButton
                            key={tool}
                            selected={data.q8_tools.includes(tool)}
                            onClick={() => toggleArrayItem('q8_tools', tool)}
                          >
                            {tool}
                          </ChipButton>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        9. რა არ მოგწონთ ან რა აკლია არსებულ პლატფორმებს?
                      </label>
                      <input
                        type="text"
                        value={data.q9_gaps}
                        onChange={(e) => setData({ ...data, q9_gaps: e.target.value })}
                        placeholder="მაგ: ზედმეტად რთულია, არ აჩვენებს რეალურ კრიზისულ სცენარებს..."
                        className="mt-2.5 w-full rounded-xl border border-white/10 bg-[#07090E] px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-7">
                    <div>
                      <h2 className="text-lg font-bold text-white">3. სტრეს-ტესტი და პროდუქტის მოლოდინი</h2>
                      <p className="text-xs text-zinc-500">წარმოიდგინეთ რეალური საბაზრო შოკი</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        10. წარმოიდგინეთ, თქვენი პორტფელი 1 თვეში 30%-ით დაეცა. როგორი იქნებოდა თქვენი პირველი რეაქცია?
                      </label>
                      <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                        {[
                          'გავყიდდი ნაწილს ან სრულად, ზარალის შესაჩერებლად',
                          'პანიკაში ჩავვარდებოდი, მაგრამ არ გავყიდდი',
                          'მშვიდად დაველოდებოდი ბაზრის აღდგენას',
                          'დავამატებდი თანხას დაბალ ფასად საყიდლად',
                        ].map((react) => (
                          <ChoiceButton
                            key={react}
                            selected={data.q10_reaction_30 === react}
                            onClick={() => setData({ ...data, q10_reaction_30: react })}
                          >
                            {react}
                          </ChoiceButton>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-zinc-200">
                          11. რამდენად დარწმუნებული ხართ, რომ იცით თქვენი პორტფელის მაქსიმალური მოსალოდნელი ვარდნა (Max Drawdown)?
                        </label>
                        <span className="font-mono text-sm font-bold text-amber-400">
                          {data.q11_confidence} / 5
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-5 gap-2">
                        {['1', '2', '3', '4', '5'].map((num) => (
                          <ChoiceButton
                            key={num}
                            selected={data.q11_confidence === num}
                            onClick={() => setData({ ...data, q11_confidence: num })}
                          >
                            {num}
                          </ChoiceButton>
                        ))}
                      </div>
                      <div className="mt-1.5 flex justify-between text-[11px] text-zinc-500">
                        <span>საერთოდ არ ვიცი</span>
                        <span>ზუსტად მაქვს დათვლილი</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        12. რომელი ფუნქცია დაგეხმარებოდათ ყველაზე მეტად სიმულატორში?{' '}
                        <span className="text-xs text-zinc-500">(აირჩიეთ სასურველი)</span>
                      </label>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {[
                          'ზუსტი ზარალის დათვლა დოლარებში ($)',
                          'აღდგენის დროის (Recovery Time) ჩვენება',
                          'Panic Sell vs. Hold შედარება',
                          'AI ახსნა: რატომ მოხდა კრიზისი',
                          'პორტფელის განაწილების რჩევები',
                        ].map((feat) => (
                          <ChipButton
                            key={feat}
                            selected={data.q12_helpful.includes(feat)}
                            onClick={() => toggleArrayItem('q12_helpful', feat)}
                          >
                            {feat}
                          </ChipButton>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        13. რომელი ისტორიული კრიზისების გათამაშება იქნებოდა თქვენთვის საინტერესო?
                      </label>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {[
                          '2008 გლობალური ფინანსური კრიზისი',
                          '2020 COVID-19 საბაზრო შოკი',
                          '2022 ინფლაციური ვარდნა (Bear Market)',
                          '2000 Dot-Com ბუშტი',
                        ].map((crisis) => (
                          <ChipButton
                            key={crisis}
                            selected={data.q13_crises.includes(crisis)}
                            onClick={() => toggleArrayItem('q13_crises', crisis)}
                          >
                            {crisis}
                          </ChipButton>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        14. როდის გამოიყენებდით ასეთ ინსტრუმენტს?
                      </label>
                      <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                        {[
                          'ახალი ინვესტიციის დაწყებამდე',
                          'ბაზარზე პანიკის დროს',
                          'პორტფელის პერიოდული გადახედვისას',
                        ].map((u) => (
                          <ChoiceButton
                            key={u}
                            selected={data.q14_usage === u}
                            onClick={() => setData({ ...data, q14_usage: u })}
                          >
                            {u}
                          </ChoiceButton>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-lg font-bold text-white">4. ბოლო დეტალები</h2>
                      <p className="text-xs text-zinc-500">დამატებითი მოსაზრება და თანხმობა</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        15. დამატებითი კომენტარი ან რჩევა პროექტისთვის (არასავალდებულო)
                      </label>
                      <textarea
                        rows={3}
                        value={data.q15_comment}
                        onChange={(e) => setData({ ...data, q15_comment: e.target.value })}
                        placeholder="ნებისმიერი იდეა, რაც სიმულატორს უფრო სასარგებლოს გახდიდა..."
                        className="mt-2.5 w-full rounded-xl border border-white/10 bg-[#07090E] px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-200">
                        ელფოსტა (არასავალდებულო)
                      </label>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        თუ გსურთ გამოგიგზავნოთ მზა სიმულატორის ბმული ტესტირებისთვის
                      </p>
                      <input
                        type="email"
                        value={data.email}
                        onChange={(e) => setData({ ...data, email: e.target.value })}
                        placeholder="investor@example.com"
                        className="mt-2 w-full rounded-xl border border-white/10 bg-[#07090E] px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-4">
                      <input
                        type="checkbox"
                        checked={data.consent}
                        onChange={(e) => setData({ ...data, consent: e.target.checked })}
                        className="mt-0.5 h-4 w-4 rounded border-zinc-600 bg-zinc-900 text-amber-400 focus:ring-amber-400"
                      />
                      <span className="text-xs leading-relaxed text-zinc-300">
                        თანახმა ვარ, ჩემი პასუხები ანონიმურად იქნას შენახული და გამოყენებული
                        სასწავლო კვლევაში პროდუქტის გასაუმჯობესებლად. *
                      </span>
                    </label>

                    {status === 'error' && (
                      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                        {errorMsg}
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-9 flex items-center justify-between border-t border-white/10 pt-6">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => setStep(step - 1)}
                      className="rounded-xl border border-white/10 bg-white/[0.03] px-5 py-2.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10"
                    >
                      ← უკან
                    </button>
                  ) : (
                    <div />
                  )}

                  {step < 4 ? (
                    <button
                      type="button"
                      onClick={() => setStep(step + 1)}
                      className="rounded-xl bg-white px-6 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
                    >
                      შემდეგი ეტაპი →
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={status === 'loading'}
                      className="rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-7 py-3 text-xs font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:from-amber-300 hover:to-orange-400 disabled:opacity-50"
                    >
                      {status === 'loading' ? 'ინახება...' : 'კვლევის დასრულება ✓'}
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function ChoiceButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border px-3.5 py-3 text-left text-xs font-medium transition ${
        selected
          ? 'border-amber-400 bg-amber-400/15 text-amber-200 shadow-sm'
          : 'border-white/10 bg-[#07090E] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
      }`}
    >
      {children}
    </button>
  );
}

function ChipButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3.5 py-2 text-xs font-medium transition ${
        selected
          ? 'border-amber-400 bg-amber-400/15 text-amber-200'
          : 'border-white/10 bg-[#07090E] text-zinc-400 hover:border-white/25 hover:text-zinc-200'
      }`}
    >
      {selected ? '✓ ' : '+ '}
      {children}
    </button>
  );
}