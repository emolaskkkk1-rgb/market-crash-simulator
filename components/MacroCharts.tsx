'use client';

import React, { useState } from 'react';

const CHARTS = [
  {
    id: 'gdp',
    title: 'მშპ-ს რეალური ზრდა (აშშ vs. საქართველო)',
    subtitle: 'აჩვენებს 2009 და 2020 წლების გლობალურ ეკონომიკურ ვარდნას',
    src: 'https://ourworldindata.org/grapher/gdp-per-capita-growth?tab=chart&country=USA~GEO',
  },
  {
    id: 'inflation',
    title: 'ინფლაციის დინამიკა (აშშ vs. საქართველო)',
    subtitle: 'აჩვენებს 2022 წლის ინფლაციურ შოკს და ნაღდი ფულის მსყიდველობითუნარიანობის კლებას',
    src: 'https://ourworldindata.org/grapher/inflation-of-consumer-prices?tab=chart&country=USA~GEO',
  },
];

export default function MacroCharts() {
  const [activeTab, setActiveTab] = useState<'gdp' | 'inflation'>('gdp');
  const current = CHARTS.find((c) => c.id === activeTab) || CHARTS[0];

  return (
    <section className="mx-auto mb-16 max-w-5xl px-4">
      <div className="rounded-2xl border border-white/10 bg-[#0D1017]/90 p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-sky-400">
              OUR WORLD IN DATA • HISTORICAL MACRO CHARTS
            </span>
            <h3 className="mt-1 text-xl sm:text-2xl font-bold text-white">
              ისტორიული მაკროეკონომიკური გრაფიკები
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-zinc-400">
              {current.subtitle}
            </p>
          </div>

          <div className="flex rounded-xl border border-white/10 bg-[#131722] p-1 self-start">
            <button
              type="button"
              onClick={() => setActiveTab('gdp')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === 'gdp'
                  ? 'bg-sky-500 text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              მშპ-ს ზრდა (GDP)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('inflation')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === 'inflation'
                  ? 'bg-sky-500 text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              ინფლაცია (CPI)
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-white/10 bg-white">
          <iframe
            src={current.src}
            loading="lazy"
            style={{ width: '100%', height: '520px', border: '0px none' }}
            title={current.title}
          />
        </div>
      </div>
    </section>
  );
}
