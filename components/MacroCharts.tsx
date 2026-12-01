'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface DataPoint {
  year: number;
  usa: number;
  geo: number;
  crisis?: string;
}

const GDP_DATA: DataPoint[] = [
  { year: 2000, usa: 4.1, geo: 1.8, crisis: '2000 Dot-Com' },
  { year: 2002, usa: 1.7, geo: 5.5 },
  { year: 2004, usa: 3.8, geo: 5.9 },
  { year: 2006, usa: 2.8, geo: 9.4 },
  { year: 2007, usa: 2.0, geo: 12.6 },
  { year: 2008, usa: 0.1, geo: 2.4, crisis: '2008 კრიზისი' },
  { year: 2009, usa: -2.6, geo: -3.7, crisis: '2009 რეცესია' },
  { year: 2010, usa: 2.7, geo: 6.2 },
  { year: 2012, usa: 2.3, geo: 6.4 },
  { year: 2014, usa: 2.5, geo: 4.4 },
  { year: 2016, usa: 1.8, geo: 2.9 },
  { year: 2018, usa: 3.0, geo: 4.8 },
  { year: 2019, usa: 2.5, geo: 5.0 },
  { year: 2020, usa: -2.2, geo: -6.8, crisis: '2020 COVID-19' },
  { year: 2021, usa: 5.8, geo: 10.6 },
  { year: 2022, usa: 1.9, geo: 11.0, crisis: '2022 შოკი' },
  { year: 2023, usa: 2.9, geo: 7.5 },
  { year: 2024, usa: 2.8, geo: 9.4 },
];

const INFLATION_DATA: DataPoint[] = [
  { year: 2000, usa: 3.4, geo: 4.1, crisis: '2000 Dot-Com' },
  { year: 2002, usa: 1.6, geo: 5.6 },
  { year: 2004, usa: 2.7, geo: 5.7 },
  { year: 2006, usa: 3.2, geo: 9.2 },
  { year: 2007, usa: 2.9, geo: 9.2 },
  { year: 2008, usa: 3.8, geo: 10.0, crisis: '2008 კრიზისი' },
  { year: 2009, usa: -0.4, geo: 1.7 },
  { year: 2010, usa: 1.6, geo: 7.1 },
  { year: 2012, usa: 2.1, geo: -0.9 },
  { year: 2014, usa: 1.6, geo: 3.1 },
  { year: 2016, usa: 1.3, geo: 2.1 },
  { year: 2018, usa: 2.4, geo: 2.6 },
  { year: 2019, usa: 1.8, geo: 4.9 },
  { year: 2020, usa: 1.2, geo: 5.2, crisis: '2020 COVID-19' },
  { year: 2021, usa: 4.7, geo: 9.6 },
  { year: 2022, usa: 8.0, geo: 11.9, crisis: '2022 ინფლაცია' },
  { year: 2023, usa: 4.1, geo: 2.5 },
  { year: 2024, usa: 2.9, geo: 1.1 },
];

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
  const [activeTab, setActiveTab] = useState<'gdp' | 'inflation'>('gdp');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const data = activeTab === 'gdp' ? GDP_DATA : INFLATION_DATA;
  const activeIndex = hoverIdx !== null ? hoverIdx : data.length - 1;
  const activePoint = data[activeIndex];

  // SVG coordinate system
  const width = 920;
  const height = 340;
  const padLeft = 48;
  const padRight = 24;
  const padTop = 32;
  const padBottom = 40;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const allValues = data.flatMap((d) => [d.usa, d.geo]);
  const minVal = Math.floor(Math.min(...allValues, 0) - 1);
  const maxVal = Math.ceil(Math.max(...allValues) + 1);
  const range = maxVal - minVal || 1;

  const getX = (idx: number) => padLeft + (idx / (data.length - 1)) * plotW;
  const getY = (val: number) => padTop + plotH - ((val - minVal) / range) * plotH;

  const usaPoints = data.map((d, i) => ({ x: getX(i), y: getY(d.usa) }));
  const geoPoints = data.map((d, i) => ({ x: getX(i), y: getY(d.geo) }));

  const usaPath = buildSmoothPath(usaPoints);
  const geoPath = buildSmoothPath(geoPoints);
  const geoAreaPath = `${geoPath} L ${geoPoints[geoPoints.length - 1].x} ${height - padBottom} L ${geoPoints[0].x} ${height - padBottom} Z`;

  const zeroY = getY(0);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const clampedX = Math.max(padLeft, Math.min(width - padRight, relX));
    const ratio = (clampedX - padLeft) / plotW;
    const idx = Math.round(ratio * (data.length - 1));
    setHoverIdx(Math.max(0, Math.min(data.length - 1, idx)));
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto mb-16 max-w-5xl px-4"
    >
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0D1017]/95 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Top subtle glow */}
        <div className="pointer-events-none absolute -top-px left-1/3 right-1/3 h-px bg-gradient-to-r from-transparent via-sky-400/60 to-transparent" />

        {/* Header + Spring Segmented Switch */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              <span className="text-[10px] font-semibold uppercase tracking-widest text-sky-400">
                WORLD BANK & OWID • INTERACTIVE MACRO TELEMETRY
              </span>
            </div>
            <h3 className="mt-2 text-xl sm:text-2xl font-bold text-white">
              ისტორიული მაკროეკონომიკური დინამიკა (2000–2024)
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-zinc-400">
              {activeTab === 'gdp'
                ? 'რეალური მშპ-ს წლიური ზრდა (%) — აჩვენებს 2009 და 2020 წლების გლობალურ რეცესიას'
                : 'სამომხმარებლო ფასების ინფლაცია (%) — აჩვენებს 2022 წლის ინფლაციურ შოკს'}
            </p>
          </div>

          <div className="relative flex rounded-xl border border-white/10 bg-[#131722] p-1 self-start">
            {([
              { id: 'gdp', label: 'მშპ-ს ზრდა (GDP)' },
              { id: 'inflation', label: 'ინფლაცია (CPI)' },
            ] as const).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative z-10 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isActive ? 'text-zinc-950' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="macroTabPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-sky-400 shadow-md shadow-sky-400/25"
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Telemetry HUD Bar */}
        <div className="mb-5 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-white/[0.07] bg-[#131722]/80 p-3.5">
          <div>
            <div className="text-[11px] text-zinc-500">არჩეული წელი</div>
            <div className="mt-0.5 flex items-center gap-2 font-mono text-base font-bold text-white">
              <span>{activePoint.year}</span>
              {activePoint.crisis && (
                <span className="rounded bg-rose-500/20 border border-rose-500/30 px-1.5 py-0.5 text-[10px] font-sans font-medium text-rose-300">
                  {activePoint.crisis}
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              საქართველო (GEO)
            </div>
            <div className={`mt-0.5 font-mono text-base font-bold ${activePoint.geo < 0 ? 'text-rose-400' : 'text-amber-400'}`}>
              {activePoint.geo > 0 ? `+${activePoint.geo}%` : `${activePoint.geo}%`}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-sky-400" />
              აშშ (USA)
            </div>
            <div className={`mt-0.5 font-mono text-base font-bold ${activePoint.usa < 0 ? 'text-rose-400' : 'text-sky-400'}`}>
              {activePoint.usa > 0 ? `+${activePoint.usa}%` : `${activePoint.usa}%`}
            </div>
          </div>

          <div className="hidden sm:flex flex-col justify-center text-right">
            <div className="text-[11px] text-zinc-500">ინტერაქცია</div>
            <div className="mt-0.5 text-xs text-zinc-400">
              გაატარეთ კურსორი გრაფიკზე
            </div>
          </div>
        </div>

        {/* Custom Interactive SVG Chart */}
        <div className="relative rounded-xl border border-white/[0.06] bg-[#080B11] p-2 sm:p-4 select-none">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${width} ${height}`}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setHoverIdx(null)}
            className="w-full h-[260px] sm:h-[340px] cursor-crosshair touch-none overflow-visible"
          >
            <defs>
              <linearGradient id="geoAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.0" />
              </linearGradient>
              <filter id="glowAmber" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Horizontal Grid Lines & Y-Axis Labels */}
            {[minVal, Math.round((minVal + maxVal) / 2), maxVal].map((val) => {
              const y = getY(val);
              return (
                <g key={val}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={padLeft - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-zinc-500 font-mono text-[11px]"
                  >
                    {val}%
                  </text>
                </g>
              );
            })}

            {/* Zero Baseline */}
            {minVal < 0 && maxVal > 0 && (
              <line
                x1={padLeft}
                y1={zeroY}
                x2={width - padRight}
                y2={zeroY}
                stroke="rgba(251, 113, 133, 0.35)"
                strokeWidth="1"
              />
            )}

            {/* Crisis Markers */}
            {data.map((d, i) =>
              d.crisis ? (
                <g key={d.year}>
                  <line
                    x1={getX(i)}
                    y1={padTop}
                    x2={getX(i)}
                    y2={height - padBottom}
                    stroke="rgba(251, 113, 133, 0.18)"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={getX(i)}
                    y={padTop - 10}
                    textAnchor="middle"
                    className="fill-rose-400/80 text-[10px] font-medium"
                  >
                    {d.year}
                  </text>
                </g>
              ) : null
            )}

            {/* X-Axis Year Labels */}
            {data.map((d, i) =>
              i % 2 === 0 || i === data.length - 1 ? (
                <text
                  key={d.year}
                  x={getX(i)}
                  y={height - 12}
                  textAnchor="middle"
                  className={`font-mono text-[11px] ${
                    i === activeIndex ? 'fill-white font-bold' : 'fill-zinc-500'
                  }`}
                >
                  {d.year}
                </text>
              ) : null
            )}

            {/* Animated Curves */}
            <AnimatePresence mode="wait">
              <motion.g
                key={activeTab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <path d={geoAreaPath} fill="url(#geoAreaGrad)" />

                <motion.path
                  d={usaPath}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                />

                <motion.path
                  d={geoPath}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="3"
                  strokeLinecap="round"
                  filter="url(#glowAmber)"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.95, ease: 'easeOut' }}
                />
              </motion.g>
            </AnimatePresence>

            {/* Interactive Crosshair & Glowing Nodes */}
            <g>
              <line
                x1={getX(activeIndex)}
                y1={padTop}
                x2={getX(activeIndex)}
                y2={height - padBottom}
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="1"
              />

              {/* USA Node */}
              <circle
                cx={usaPoints[activeIndex].x}
                cy={usaPoints[activeIndex].y}
                r="7"
                fill="rgba(56, 189, 248, 0.25)"
              />
              <circle
                cx={usaPoints[activeIndex].x}
                cy={usaPoints[activeIndex].y}
                r="4"
                fill="#38BDF8"
                stroke="#080B11"
                strokeWidth="1.5"
              />

              {/* GEO Node */}
              <circle
                cx={geoPoints[activeIndex].x}
                cy={geoPoints[activeIndex].y}
                r="8"
                fill="rgba(245, 158, 11, 0.28)"
              />
              <circle
                cx={geoPoints[activeIndex].x}
                cy={geoPoints[activeIndex].y}
                r="4.5"
                fill="#F59E0B"
                stroke="#080B11"
                strokeWidth="1.5"
              />
            </g>
          </svg>
        </div>

        {/* Bottom Source Attribution */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span>
            წყარო: World Bank Open Data & Our World in Data (2000–2024 რეალური სტატისტიკა)
          </span>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-amber-400" /> საქართველო
            </span>
            <span className="flex items-center gap-1.5 text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-sky-400" /> აშშ
            </span>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
