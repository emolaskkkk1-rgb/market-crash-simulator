'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';

interface RecoveryTrajectoryProps {
  initialAmount: number;
  drawdownPct: number; // e.g. -42
  recoveryMonths: number; // e.g. 24
  currencySymbol: string;
}

export default function RecoveryTrajectory({
  initialAmount,
  drawdownPct,
  recoveryMonths,
  currencySymbol,
}: RecoveryTrajectoryProps) {
  const totalMonths = Math.max(recoveryMonths + 12, 36);
  const [selectedMonth, setSelectedMonth] = useState<number>(Math.min(8, totalMonths));

  const bottomMonth = Math.max(3, Math.round(recoveryMonths * 0.35));
  const safeDrawdown = Math.min(-5, drawdownPct);
  const aiDrawdown = safeDrawdown * 0.58; // AI balanced portfolio drops ~42% less

  // Generate month-by-month trajectory points
  const points = Array.from({ length: totalMonths + 1 }, (_, m) => {
    let pctChange = 0;
    if (m <= bottomMonth) {
      const progress = m / bottomMonth;
      pctChange = safeDrawdown * Math.sin((progress * Math.PI) / 2);
    } else if (m <= recoveryMonths) {
      const progress = (m - bottomMonth) / Math.max(1, recoveryMonths - bottomMonth);
      pctChange = safeDrawdown * (1 - progress);
    } else {
      const extraMonths = m - recoveryMonths;
      pctChange = extraMonths * 0.65;
    }

    let aiPctChange = 0;
    const aiRecovery = Math.max(bottomMonth + 2, Math.round(recoveryMonths * 0.65));
    if (m <= bottomMonth) {
      const progress = m / bottomMonth;
      aiPctChange = aiDrawdown * Math.sin((progress * Math.PI) / 2);
    } else if (m <= aiRecovery) {
      const progress = (m - bottomMonth) / Math.max(1, aiRecovery - bottomMonth);
      aiPctChange = aiDrawdown * (1 - progress);
    } else {
      aiPctChange = (m - aiRecovery) * 0.75;
    }

    return {
      month: m,
      userVal: Math.round(initialAmount * (1 + pctChange / 100)),
      aiVal: Math.round(initialAmount * (1 + aiPctChange / 100)),
    };
  });

  const allVals = points.flatMap((p) => [p.userVal, p.aiVal]);
  const minVal = Math.min(...allVals) * 0.95;
  const maxVal = Math.max(...allVals) * 1.05;
  const range = maxVal - minVal || 1;

  const w = 680;
  const h = 190;
  const padL = 16;
  const padR = 16;
  const padT = 18;
  const padB = 24;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const getX = (m: number) => padL + (m / totalMonths) * plotW;
  const getY = (val: number) => padT + plotH - ((val - minVal) / range) * plotH;

  const userPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(p.month)} ${getY(p.userVal)}`)
    .join(' ');
  const aiPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(p.month)} ${getY(p.aiVal)}`)
    .join(' ');

  const currentPoint = points[selectedMonth] || points[0];
  const savedDiff = currentPoint.aiVal - currentPoint.userVal;

  return (
    <div className="mt-5 rounded-2xl border border-white/10 bg-[#080B11] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
            INTERACTIVE RECOVERY TIMELINE
          </span>
          <h4 className="text-sm font-bold text-white">
            კაპიტალის დინამიკა თვეების მიხედვით (თვე {selectedMonth})
          </h4>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="text-zinc-400">პორტფელი:</span>
            <span className="font-mono font-bold text-white">
              {currencySymbol}
              {currentPoint.userVal.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="text-zinc-400">AI ბალანსი:</span>
            <span className="font-mono font-bold text-emerald-400">
              {currencySymbol}
              {currentPoint.aiVal.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive SVG Trajectory */}
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[165px] sm:h-[190px] overflow-visible">
        <defs>
          <linearGradient id="crashGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Baseline (Initial Capital) */}
        <line
          x1={padL}
          y1={getY(initialAmount)}
          x2={w - padR}
          y2={getY(initialAmount)}
          stroke="rgba(255,255,255,0.12)"
          strokeDasharray="4 4"
        />

        {/* AI Optimized Curve */}
        <path
          d={aiPath}
          fill="none"
          stroke="#10B981"
          strokeWidth="2"
          strokeDasharray="5 4"
        />

        {/* User Portfolio Curve */}
        <motion.path
          d={userPath}
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2.8"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.7 }}
        />

        {/* Interactive Month Scrubber Line */}
        <line
          x1={getX(selectedMonth)}
          y1={padT}
          x2={getX(selectedMonth)}
          y2={h - padB}
          stroke="rgba(255,255,255,0.4)"
        />
        <circle
          cx={getX(selectedMonth)}
          cy={getY(currentPoint.userVal)}
          r="5"
          fill="#F59E0B"
          stroke="#080B11"
          strokeWidth="2"
        />
        <circle
          cx={getX(selectedMonth)}
          cy={getY(currentPoint.aiVal)}
          r="5"
          fill="#10B981"
          stroke="#080B11"
          strokeWidth="2"
        />

        {/* X-Axis Labels */}
        <text x={padL} y={h - 4} className="fill-zinc-500 font-mono text-[10px]">
          თვე 0
        </text>
        <text
          x={getX(bottomMonth)}
          y={h - 4}
          textAnchor="middle"
          className="fill-rose-400 font-mono text-[10px]"
        >
          ფსკერი ({bottomMonth} თვე)
        </text>
        <text
          x={w - padR}
          y={h - 4}
          textAnchor="end"
          className="fill-zinc-500 font-mono text-[10px]"
        >
          თვე {totalMonths}
        </text>
      </svg>

      {/* Interactive Slider */}
      <div className="mt-2 flex items-center gap-3">
        <span className="text-[11px] text-zinc-400 shrink-0">დროის სკალა:</span>
        <input
          type="range"
          min={0}
          max={totalMonths}
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(Number(e.target.value))}
          className="w-full accent-amber-400 cursor-pointer"
        />
        {savedDiff > 0 && (
          <span className="shrink-0 rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
            AI +{currencySymbol}
            {savedDiff.toLocaleString()}
          </span>
        )}
      </div>
    </div>
  );
}