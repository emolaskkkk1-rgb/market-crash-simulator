'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface CountryOption {
  code: string;
  name: string;
  nameKa: string;
  region: string;
  color: string;
  coords: { x: number; y: number };
}

const COUNTRIES: CountryOption[] = [
  { code: 'GEO', name: 'Georgia', nameKa: 'საქართველო', region: 'Europe & Central Asia', color: '#F59E0B', coords: { x: 565, y: 118 } },
  { code: 'USA', name: 'United States', nameKa: 'აშშ', region: 'North America', color: '#38BDF8', coords: { x: 215, y: 122 } },
  { code: 'DEU', name: 'Germany', nameKa: 'გერმანია', region: 'Europe & Central Asia', color: '#34D399', coords: { x: 485, y: 98 } },
  { code: 'GBR', name: 'United Kingdom', nameKa: 'დიდი ბრიტანეთი', region: 'Europe & Central Asia', color: '#A78BFA', coords: { x: 452, y: 94 } },
  { code: 'EST', name: 'Estonia', nameKa: 'ესტონეთი', region: 'Europe & Central Asia', color: '#F472B6', coords: { x: 515, y: 80 } },
  { code: 'POL', name: 'Poland', nameKa: 'პოლონეთი', region: 'Europe & Central Asia', color: '#2DD4BF', coords: { x: 505, y: 96 } },
  { code: 'TUR', name: 'Turkey', nameKa: 'თურქეთი', region: 'Europe & Central Asia', color: '#FB7185', coords: { x: 545, y: 126 } },
  { code: 'JPN', name: 'Japan', nameKa: 'იაპონია', region: 'East Asia & Pacific', color: '#60A5FA', coords: { x: 785, y: 132 } },
  { code: 'CHN', name: 'China', nameKa: 'ჩინეთი', region: 'East Asia & Pacific', color: '#FBBF24', coords: { x: 710, y: 138 } },
];

const YEARS = Array.from({ length: 30 }, (_, i) => 1995 + i);

function buildSmoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return '';
  return points.reduce((acc, point, i, arr) => {
    if (i === 0) return `M ${point.x} ${point.y}`;
    const prev = arr[i - 1];
    const cx = (prev.x + point.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${point.y}, ${point.x} ${point.y}`;
  }, '');
}

export default function MacroCharts() {
  const [indicator, setIndicator] = useState<'gdp' | 'inflation'>('gdp');
  const [viewMode, setViewMode] = useState<'line' | 'bar' | 'map' | 'table'>('line');
  const [selectedCodes, setSelectedCodes] = useState<string[]>(['GEO', 'USA']);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [yearIndex, setYearIndex] = useState<number>(YEARS.length - 1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showDrawer, setShowDrawer] = useState<boolean>(true);
  const [dataCache, setDataCache] = useState<Record<string, Record<string, Record<number, number>>>>({
    gdp: {},
    inflation: {},
  });
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const activeYear = YEARS[yearIndex];
  const wbCode = indicator === 'gdp' ? 'NY.GDP.MKTP.KD.ZG' : 'FP.CPI.TOTL.ZG';

  useEffect(() => {
    const missing = COUNTRIES.map((c) => c.code).filter(
      (code) => !dataCache[indicator]?.[code]
    );
    if (missing.length === 0) return;

    let cancelled = false;
    setLoadingData(true);

    const codesParam = missing.join(';');
    fetch(`https://api.worldbank.org/v2/country/${codesParam}/indicator/${wbCode}?date=1995:2024&format=json&per_page=1000`)
      .then((res) => res.json())
      .then((json) => {
        if (cancelled || !Array.isArray(json) || !Array.isArray(json[1])) return;
        const nextForIndicator: Record<string, Record<number, number>> = {
          ...(dataCache[indicator] || {}),
        };
        for (const c of missing) {
          if (!nextForIndicator[c]) nextForIndicator[c] = {};
        }
        for (const row of json[1]) {
          const iso3 = row.countryiso3code;
          const yr = Number(row.date);
          if (iso3 && row.value !== null && !isNaN(yr)) {
            if (!nextForIndicator[iso3]) nextForIndicator[iso3] = {};
            nextForIndicator[iso3][yr] = Number(row.value.toFixed(2));
          }
        }
        setDataCache((prev) => ({
          ...prev,
          [indicator]: nextForIndicator,
        }));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingData(false);
      });

    return () => {
      cancelled = true;
    };
  }, [indicator, wbCode]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setYearIndex((prev) => {
        if (prev >= YEARS.length - 1) {
          setIsPlaying(false);
          return YEARS.length - 1;
        }
        return prev + 1;
      });
    }, 320);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const togglePlay = () => {
    if (!isPlaying && yearIndex >= YEARS.length - 1) {
      setYearIndex(0);
    }
    setIsPlaying((p) => !p);
  };

  const toggleCountry = (code: string) => {
    setSelectedCodes((prev) => {
      if (prev.includes(code)) {
        return prev.length > 1 ? prev.filter((c) => c !== code) : prev;
      }
      return [...prev, code];
    });
  };

  const filteredCountries = COUNTRIES.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.nameKa.includes(searchQuery);
    const matchesRegion = regionFilter === 'ALL' || c.region === regionFilter;
    return matchesSearch && matchesRegion;
  });

  const currentSeries = selectedCodes.map((code) => {
    const meta = COUNTRIES.find((c) => c.code === code)!;
    const yearly = dataCache[indicator]?.[code] || {};
    return { meta, yearly };
  });

  const allVals = currentSeries.flatMap((s) =>
    YEARS.map((y) => s.yearly[y]).filter((v): v is number => v !== undefined)
  );
  const minVal = allVals.length ? Math.floor(Math.min(...allVals, 0) - 2) : -10;
  const maxVal = allVals.length ? Math.ceil(Math.max(...allVals, 5) + 2) : 15;
  const range = maxVal - minVal || 1;

  const width = 760;
  const height = 320;
  const padL = 44;
  const padR = 20;
  const padT = 24;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const getX = (idx: number) => padL + (idx / (YEARS.length - 1)) * plotW;
  const getY = (val: number) => padT + plotH - ((val - minVal) / range) * plotH;

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current || isPlaying) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const clamped = Math.max(padL, Math.min(width - padR, relX));
    const idx = Math.round(((clamped - padL) / plotW) * (YEARS.length - 1));
    setYearIndex(Math.max(0, Math.min(YEARS.length - 1, idx)));
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5 }}
      className="mx-auto mb-16 max-w-5xl px-4"
    >
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0D1017]/95 p-5 sm:p-7 shadow-2xl backdrop-blur-xl">
        <div className="pointer-events-none absolute -top-px left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              <span className="text-[10px] font-semibold uppercase tracking-widest text-sky-400">
                WORLD BANK & OWID • INTERACTIVE MACRO EXPLORER
              </span>
            </div>
            <h3 className="mt-2 text-xl sm:text-2xl font-bold text-white">
              {indicator === 'gdp'
                ? 'მშპ-ს წლიური ზრდა (1995–2024)'
                : 'სამომხმარებლო ინფლაცია CPI (1995–2024)'}
            </h3>
            <p className="mt-1 text-xs text-zinc-400">
              აირჩიეთ ქვეყნები, შეცვალეთ რეჟიმი (Line, Bar, Map, Table) ან გაუშვით Play Time-Lapse.
            </p>
          </div>

          <div className="relative flex rounded-xl border border-white/10 bg-[#131722] p-1 self-start">
            {([
              { id: 'gdp', label: 'მშპ-ს ზრდა (GDP)' },
              { id: 'inflation', label: 'ინფლაცია (CPI)' },
            ] as const).map((tab) => {
              const active = indicator === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setIndicator(tab.id)}
                  className={`relative z-10 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active ? 'text-zinc-950' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="indicatorPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-sky-400"
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-white/[0.07] py-3 mb-5">
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'line', label: '📈 Line' },
              { id: 'bar', label: '📊 Bar' },
              { id: 'map', label: '🌍 Map' },
              { id: 'table', label: '📋 Table' },
            ] as const).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  viewMode === mode.id
                    ? 'bg-white/15 text-white border border-white/20'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200 border border-transparent'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowDrawer((s) => !s)}
            className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 transition hover:bg-amber-500/20"
          >
            ✎ ქვეყნების ფილტრი ({selectedCodes.length})
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={showDrawer ? 'lg:col-span-8' : 'lg:col-span-12'}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#131722]/80 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400">წელი:</span>
                <span className="font-mono text-base font-bold text-white">{activeYear}</span>
                {loadingData && (
                  <span className="text-[11px] text-sky-400 animate-pulse">იტვირთება...</span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {currentSeries.map(({ meta, yearly }) => {
                  const val = yearly[activeYear];
                  return (
                    <div key={meta.code} className="flex items-center gap-1.5 text-xs">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      <span className="text-zinc-300">{meta.nameKa}:</span>
                      <span className="font-mono font-bold text-white">
                        {val !== undefined ? `${val > 0 ? '+' : ''}${val}%` : 'N/A'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="relative rounded-xl border border-white/[0.07] bg-[#080B11] p-3 sm:p-4 min-h-[320px] flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {viewMode === 'line' && (
                  <motion.div
                    key="line"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <svg
                      ref={svgRef}
                      viewBox={`0 0 ${width} ${height}`}
                      onPointerMove={handlePointerMove}
                      className="w-full h-[260px] sm:h-[310px] cursor-crosshair touch-none overflow-visible"
                    >
                      {[minVal, Math.round((minVal + maxVal) / 2), maxVal].map((v) => (
                        <g key={v}>
                          <line
                            x1={padL}
                            y1={getY(v)}
                            x2={width - padR}
                            y2={getY(v)}
                            stroke="rgba(255,255,255,0.06)"
                            strokeDasharray="4 4"
                          />
                          <text
                            x={padL - 8}
                            y={getY(v) + 4}
                            textAnchor="end"
                            className="fill-zinc-500 font-mono text-[10px]"
                          >
                            {v}%
                          </text>
                        </g>
                      ))}

                      {minVal < 0 && maxVal > 0 && (
                        <line
                          x1={padL}
                          y1={getY(0)}
                          x2={width - padR}
                          y2={getY(0)}
                          stroke="rgba(251, 113, 133, 0.35)"
                        />
                      )}

                      {YEARS.map((y, idx) =>
                        idx % 5 === 0 || idx === YEARS.length - 1 ? (
                          <text
                            key={y}
                            x={getX(idx)}
                            y={height - 10}
                            textAnchor="middle"
                            className={`font-mono text-[10px] ${
                              idx === yearIndex ? 'fill-white font-bold' : 'fill-zinc-500'
                            }`}
                          >
                            {y}
                          </text>
                        ) : null
                      )}

                      {currentSeries.map(({ meta, yearly }) => {
                        const pts = YEARS.map((y, i) =>
                          yearly[y] !== undefined ? { x: getX(i), y: getY(yearly[y]) } : null
                        ).filter((p): p is { x: number; y: number } => p !== null);

                        const activeVal = yearly[activeYear];
                        return (
                          <g key={meta.code}>
                            <path
                              d={buildSmoothPath(pts)}
                              fill="none"
                              stroke={meta.color}
                              strokeWidth="2.5"
                              strokeLinecap="round"
                            />
                            {activeVal !== undefined && (
                              <circle
                                cx={getX(yearIndex)}
                                cy={getY(activeVal)}
                                r="5"
                                fill={meta.color}
                                stroke="#080B11"
                                strokeWidth="2"
                              />
                            )}
                          </g>
                        );
                      })}

                      <line
                        x1={getX(yearIndex)}
                        y1={padT}
                        x2={getX(yearIndex)}
                        y2={height - padB}
                        stroke="rgba(255,255,255,0.35)"
                      />
                    </svg>
                  </motion.div>
                )}

                {viewMode === 'bar' && (
                  <motion.div
                    key="bar"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-3 py-2"
                  >
                    <div className="text-xs text-zinc-400 mb-2">
                      შედარება {activeYear} წლის მონაცემებით:
                    </div>
                    {currentSeries
                      .map(({ meta, yearly }) => ({ meta, val: yearly[activeYear] ?? 0 }))
                      .sort((a, b) => b.val - a.val)
                      .map(({ meta, val }) => {
                        const barPct = Math.min(
                          100,
                          Math.max(4, (Math.abs(val) / Math.max(Math.abs(maxVal), 15)) * 100)
                        );
                        return (
                          <div key={meta.code} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-medium text-zinc-200">
                                {meta.nameKa} ({meta.name})
                              </span>
                              <span
                                className={`font-mono font-bold ${
                                  val < 0 ? 'text-rose-400' : 'text-emerald-400'
                                }`}
                              >
                                {val > 0 ? `+${val}%` : `${val}%`}
                              </span>
                            </div>
                            <div className="h-3 w-full rounded-full bg-white/5 overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${barPct}%` }}
                                transition={{ duration: 0.4 }}
                                className="h-full rounded-full"
                                style={{ backgroundColor: val < 0 ? '#FB7185' : meta.color }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </motion.div>
                )}

                {viewMode === 'map' && (
                  <motion.div
                    key="map"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <svg viewBox="0 0 900 260" className="w-full h-[250px] sm:h-[290px]">
                      <path
                        d="M110,70 L270,65 L290,145 L220,175 L150,150 Z M420,60 L580,55 L610,145 L440,145 Z M620,75 L820,75 L830,175 L650,175 Z M250,180 L330,180 L310,245 L260,240 Z M460,155 L560,155 L545,235 L475,230 Z"
                        fill="rgba(255,255,255,0.04)"
                        stroke="rgba(255,255,255,0.08)"
                      />
                      {COUNTRIES.map((c) => {
                        const val = dataCache[indicator]?.[c.code]?.[activeYear];
                        const isSelected = selectedCodes.includes(c.code);
                        const radius =
                          val !== undefined
                            ? Math.min(22, Math.max(8, Math.abs(val) * 1.6 + 7))
                            : 7;
                        const fill =
                          val === undefined
                            ? '#52525B'
                            : val < 0
                            ? '#FB7185'
                            : c.color;
                        return (
                          <g
                            key={c.code}
                            onClick={() => toggleCountry(c.code)}
                            className="cursor-pointer"
                          >
                            <circle
                              cx={c.coords.x}
                              cy={c.coords.y}
                              r={radius + 5}
                              fill={fill}
                              opacity={isSelected ? 0.25 : 0.08}
                            />
                            <circle
                              cx={c.coords.x}
                              cy={c.coords.y}
                              r={radius}
                              fill={fill}
                              stroke={isSelected ? '#FFFFFF' : '#080B11'}
                              strokeWidth={isSelected ? 2 : 1}
                            />
                            <text
                              x={c.coords.x}
                              y={c.coords.y - radius - 5}
                              textAnchor="middle"
                              className="fill-zinc-200 text-[10px] font-semibold"
                            >
                              {c.code} {val !== undefined ? `(${val}%)` : ''}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                    <div className="text-[11px] text-zinc-500 text-center">
                      დააჭირეთ ქვეყნის წერტილს რუკაზე მის დასამატებლად ({activeYear} წ.)
                    </div>
                  </motion.div>
                )}

                {viewMode === 'table' && (
                  <motion.div
                    key="table"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="overflow-x-auto"
                  >
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-zinc-400">
                          <th className="py-2 px-3">ქვეყანა</th>
                          <th className="py-2 px-3">რეგიონი</th>
                          <th className="py-2 px-3 text-right">{activeYear} წ.</th>
                          <th className="py-2 px-3 text-right">2009 კრიზისი</th>
                          <th className="py-2 px-3 text-right">2020 COVID</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {currentSeries.map(({ meta, yearly }) => (
                          <tr key={meta.code} className="hover:bg-white/[0.03]">
                            <td className="py-2.5 px-3 font-medium text-white flex items-center gap-2">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: meta.color }}
                              />
                              {meta.nameKa}
                            </td>
                            <td className="py-2.5 px-3 text-zinc-400">{meta.region}</td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-300">
                              {yearly[activeYear] !== undefined ? `${yearly[activeYear]}%` : 'N/A'}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-zinc-300">
                              {yearly[2009] !== undefined ? `${yearly[2009]}%` : 'N/A'}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-zinc-300">
                              {yearly[2020] !== undefined ? `${yearly[2020]}%` : 'N/A'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#131722] px-4 py-3">
              <button
                type="button"
                onClick={togglePlay}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
              >
                {isPlaying ? '❚❚' : '▶'}
              </button>
              <span className="font-mono text-xs text-zinc-400">{YEARS[0]}</span>
              <input
                type="range"
                min={0}
                max={YEARS.length - 1}
                value={yearIndex}
                onChange={(e) => {
                  setIsPlaying(false);
                  setYearIndex(Number(e.target.value));
                }}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <span className="font-mono text-xs font-bold text-white">{activeYear}</span>
            </div>
          </div>

          {showDrawer && (
            <div className="lg:col-span-4 rounded-xl border border-white/10 bg-[#131722]/90 p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                    ADD / REMOVE COUNTRIES
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCodes(['GEO', 'USA'])}
                    className="text-[11px] text-amber-400 hover:underline"
                  >
                    Reset
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="ქვეყნის ძებნა..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#080B11] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none mb-2.5"
                />

                <select
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#080B11] px-3 py-1.5 text-xs text-zinc-300 focus:outline-none mb-3"
                >
                  <option value="ALL">ყველა რეგიონი ({COUNTRIES.length})</option>
                  <option value="Europe & Central Asia">Europe & Central Asia</option>
                  <option value="North America">North America</option>
                  <option value="East Asia & Pacific">East Asia & Pacific</option>
                </select>

                <div className="max-h-[245px] overflow-y-auto space-y-1.5 pr-1">
                  {filteredCountries.map((country) => {
                    const checked = selectedCodes.includes(country.code);
                    const val = dataCache[indicator]?.[country.code]?.[activeYear];
                    return (
                      <button
                        key={country.code}
                        type="button"
                        onClick={() => toggleCountry(country.code)}
                        className={`w-full flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition ${
                          checked
                            ? 'border-white/20 bg-white/10 text-white'
                            : 'border-white/5 bg-[#080B11]/60 text-zinc-400 hover:border-white/15'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-3.5 w-3.5 items-center justify-center rounded border text-[10px]"
                            style={{
                              borderColor: country.color,
                              backgroundColor: checked ? country.color : 'transparent',
                              color: '#080B11',
                            }}
                          >
                            {checked ? '✓' : ''}
                          </span>
                          <span>{country.nameKa}</span>
                        </div>
                        <span className="font-mono text-[11px] text-zinc-300">
                          {val !== undefined ? `${val}%` : '...'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-white/10 text-[10px] text-zinc-500">
                წყარო: World Bank Open Data API (1995–2024)
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}