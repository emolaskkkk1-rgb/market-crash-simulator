'use client';

import React from 'react';

export default function BrandLogo({ size = 36 }: { size?: number }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_0_12px_rgba(245,158,11,0.35)]"
      >
        <defs>
          <linearGradient id="logoBg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
          <linearGradient id="logoStroke" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id="pulseLine" x1="8" y1="20" x2="32" y2="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F43F5E" />
            <stop offset="45%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>

        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="10"
          fill="url(#logoBg)"
          stroke="url(#logoStroke)"
          strokeWidth="1.5"
        />

        {/* Subtle grid cross */}
        <line x1="20" y1="6" x2="20" y2="34" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        <line x1="6" y1="20" x2="34" y2="20" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

        {/* Crash -> Bottom -> Recovery Curve */}
        <path
          d="M8 15 L14 14 L19 28 L25 18 L32 11"
          stroke="url(#pulseLine)"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Recovery peak dot */}
        <circle cx="32" cy="11" r="2.5" fill="#10B981" />
      </svg>

      <div className="flex flex-col leading-none">
        <span className="text-sm sm:text-base font-extrabold tracking-tight text-white">
          CRASH<span className="text-amber-400">LAB</span>
        </span>
        <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-400 mt-0.5">
          AI STRESS SIMULATOR
        </span>
      </div>
    </div>
  );
}