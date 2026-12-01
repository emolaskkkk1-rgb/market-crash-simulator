'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import * as topojson from 'topojson-client';
import worldAtlas from 'world-atlas/countries-110m.json';

interface CountryOption {
  code: string;
  numId: string;
  name: string;
  nameKa: string;
  region: string;
  color: string;
}

const COUNTRIES: CountryOption[] = [
  { code: 'GEO', numId: '268', name: 'Georgia', nameKa: 'საქართველო', region: 'Europe & Central Asia', color: '#F59E0B' },
  { code: 'USA', numId: '840', name: 'United States', nameKa: 'აშშ', region: 'North America', color: '#38BDF8' },
  { code: 'DEU', numId: '276', name: 'Germany', nameKa: 'გერმანია', region: 'Europe & Central Asia', color: '#34D399' },
  { code: 'GBR', numId: '826', name: 'United Kingdom', nameKa: 'დიდი ბრიტანეთი', region: 'Europe & Central Asia', color: '#A78BFA' },
  { code: 'FRA', numId: '250', name: 'France', nameKa: 'საფრანგეთი', region: 'Europe & Central Asia', color: '#EC4899' },
  { code: 'EST', numId: '233', name: 'Estonia', nameKa: 'ესტონეთი', region: 'Europe & Central Asia', color: '#F472B6' },
  { code: 'POL', numId: '616', name: 'Poland', nameKa: 'პოლონეთი', region: 'Europe & Central Asia', color: '#2DD4BF' },
  { code: 'TUR', numId: '792', name: 'Turkey', nameKa: 'თურქეთი', region: 'Europe & Central Asia', color: '#FB7185' },
  { code: 'UKR', numId: '804', name: 'Ukraine', nameKa: 'უკრაინა', region: 'Europe & Central Asia', color: '#FACC15' },
  { code: 'JPN', numId: '392', name: 'Japan', nameKa: 'იაპონია', region: 'East Asia & Pacific', color: '#60A5FA' },
  { code: 'CHN', numId: '156', name: 'China', nameKa: 'ჩინეთი', region: 'East Asia & Pacific', color: '#F97316' },
  { code: 'IND', numId: '356', name: 'India', nameKa: 'ინდოეთი', region: 'South Asia', color: '#10B981' },
  { code: 'BRA', numId: '076', name: 'Brazil', nameKa: 'ბრაზილია', region: 'Latin America', color: '#84CC16' },
  { code: 'CAN', numId: '124', name: 'Canada', nameKa: 'კანადა', region: 'North America', color: '#06B6D4' },
  { code: 'AUS', numId: '036', name: 'Australia', nameKa: 'ავსტრალია', region: 'East Asia & Pacific', color: '#8B5CF6' },
];

const NUM_TO_COUNTRY = Object.fromEntries(COUNTRIES.map((c) => [c.numId, c]));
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
  const [hoveredMapCountry, setHoveredMapCountry] = useState<{
    name: string;
    code?: string;
    val?: number;
    x: number;
    y: number;
  } | null>(null);

  const [dataCache, setDataCache] = useState<Record<string, Record<string, Record<number, number>>>>({
    gdp: {},
    inflation: {},
  });
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const activeYear = YEARS[yearIndex];
  const wbCode = indicator === 'gdp' ? 'NY.GDP.MKTP.KD.ZG' : 'FP.CPI.TOTL.ZG';

  // Build real world map paths using d3-geo + world-atlas TopoJSON
  const mapFeatures = useMemo(() => {
    const topo = worldAtlas as any;
    const geoJson = topojson.feature(topo, topo.objects.countries) as any;
    const projection = geoNaturalEarth1().scale(155).translate([430, 175]);
    const pathGenerator = geoPath().projection(projection);

    return (geoJson.features || [])
      .filter((f: any) => String(f.id) !== '010') // exclude Antarctica for cleaner view
      .map((f: any) => {
        const numId = String(f.id).padStart(3, '0');
        return {
          id: numId,
          name: f.properties?.name || 'Country',
          d: pathGenerator(f) || '',
          matchedCountry: NUM_TO_COUNTRY[numId],
        };
      });
  }, []);

  useEffect(() => {
    const missing = COUNTRIES.map((c) => c.code).filter(
      (code) => !dataCache[indicator]?.[code]
    );
    if (missing.length === 0) return;

    let cancelled = false;
    setLoadingData(true);

    const codesParam = missing.join(';');
    fetch(`https://api.worldbank.org/v2/country/${codesParam}/indicator/${wbCode}?date=1995:2024&format=json&per_page=1500`)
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

  const getCountryFill = (country?: CountryOption) => {
    if (!country) return '#151B28';
    const val = dataCache[indicator]?.[country.code]?.[activeYear];
    const isSelected = selectedCodes.includes(country.code);
    if (val === undefined) return isSelected ? '#334155' : '#1E293B';
    if (indicator === 'gdp') {
      if (val < 0) return isSelected ? '#F43F5E' : '#9F1239';
      if (val >= 5) return isSelected ? '#10B981' : '#065F46';
      return isSelected ? '#38BDF8' : '#0369A1';
    } else {
      if (val >= 8) return isSelected ? '#F43F5E' : '#9F1239';
      if (val >= 4) return isSelected ? '#F59E0B' : '#92400E';
      return isSelected ? '#38BDF8' : '#0369A1';
    }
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

            <div className="relative rounded-xl border border-white/[0.07] bg-[#080B11] p-3 sm:p-4 min-h-[330px] flex flex-col justify-center">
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
                    className="relative"
                    onMouseLeave={() => setHoveredMapCountry(null)}
                  >
                    <svg viewBox="0 0 860 350" className="w-full h-[270px] sm:h-[320px] select-none">
                      <g>
                        {mapFeatures.map((feat: any) => {
                          const c = feat.matchedCountry as CountryOption | undefined;
                          const isSelected = c ? selectedCodes.includes(c.code) : false;
                          const val = c ? dataCache[indicator]?.[c.code]?.[activeYear] : undefined;

                          return (
                            <path
                              key={feat.id + feat.name}
                              d={feat.d}
                              fill={getCountryFill(c)}
                              stroke={isSelected ? '#FFFFFF' : '#090D16'}
                              strokeWidth={isSelected ? 1.2 : 0.5}
                              className={`transition-colors duration-200 ${
                                c ? 'cursor-pointer hover:brightness-125' : 'opacity-80'
                              }`}
                              onClick={() => {
                                if (c) toggleCountry(c.code);
                              }}
                              onMouseMove={(e) => {
                                const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                                if (!rect) return;
                                setHoveredMapCountry({
                                  name: c ? `${c.nameKa} (${c.name})` : feat.name,
                                  code: c?.code,
                                  val,
                                  x: e.clientX - rect.left,
                                  y: e.clientY - rect.top,
                                });
                              }}
                            />
                          );
                        })}
                      </g>
                    </svg>

                    {/* Interactive Hover Tooltip */}
                    {hoveredMapCountry && (
                      <div
                        style={{
                          left: Math.min(Math.max(hoveredMapCountry.x + 12, 10), 480),
                          top: Math.max(hoveredMapCountry.y - 45, 10),
                        }}
                        className="pointer-events-none absolute z-20 rounded-xl border border-white/15 bg-[#0D1017]/95 px-3 py-2 text-xs shadow-xl backdrop-blur"
                      >
                        <div className="font-semibold text-white">{hoveredMapCountry.name}</div>
                        <div className="mt-0.5 text-[11px] text-zinc-400">
                          {hoveredMapCountry.val !== undefined ? (
                            <>
                              {activeYear} წ.:{' '}
                              <span
                                className={`font-mono font-bold ${
                                  hoveredMapCountry.val < 0 ? 'text-rose-400' : 'text-emerald-400'
                                }`}
                              >
                                {hoveredMapCountry.val > 0
                                  ? `+${hoveredMapCountry.val}%`
                                  : `${hoveredMapCountry.val}%`}
                              </span>
                              <span className="block text-[10px] text-amber-400 mt-0.5">
                                დააჭირეთ შესადარებლად
                              </span>
                            </>
                          ) : (
                            <span>მონაცემი ხელმისაწვდომია ფილტრის ქვეყნებისთვის</span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Map Legend */}
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400 px-1">
                      <span>დააჭირეთ ქვეყანას რუკაზე მის ასარჩევად ({activeYear} წ.)</span>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" /> ვარდნა (&lt;0%)
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" /> ზომიერი (0–5%)
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> მაღალი (&gt;5%)
                        </span>
                      </div>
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
                  <option value="South Asia">South Asia</option>
                  <option value="Latin America">Latin America</option>
                </select>

                <div className="max-h-[255px] overflow-y-auto space-y-1.5 pr-1">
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