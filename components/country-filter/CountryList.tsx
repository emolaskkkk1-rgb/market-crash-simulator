"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  COUNTRIES_KA,
  CountryMetaKa,
  georgianCollator,
  iso2ToFlagEmoji,
  RegionKey,
  REGION_OPTIONS,
} from "./countries.ka";

export type CountryValuesMap = Record<string, number | null | undefined>;

const ROW_HEIGHT = 44;
const VIEWPORT_HEIGHT = 280;
const OVERSCAN = 5;

function formatMetricValue(val: number | null | undefined) {
  if (val === null || val === undefined || Number.isNaN(val)) {
    return {
      text: "მონაცემი არ არის",
      tone: "missing" as const,
      direction: null,
    };
  }
  const sign = val > 0 ? "+" : "";
  const text = `${sign}${val.toFixed(2)}%`;
  if (val < 0) {
    return { text, tone: "negative" as const, direction: "down" as const };
  }
  if (val > 5) {
    return { text, tone: "positive" as const, direction: "up" as const };
  }
  return {
    text,
    tone: "neutral" as const,
    direction: val >= 0 ? ("up" as const) : ("down" as const),
  };
}

export function CountryList({
  selectedCodes,
  colorByCode,
  maxSelected,
  searchQuery,
  region,
  onRegionChange,
  valuesByIso2,
  loading = false,
  onToggleCountry,
  onHoverCountry,
  onConfirm,
}: {
  selectedCodes: string[];
  colorByCode: Record<string, string>;
  maxSelected: number;
  searchQuery: string;
  region: RegionKey;
  onRegionChange: (region: RegionKey) => void;
  valuesByIso2: CountryValuesMap;
  loading?: boolean;
  onToggleCountry: (code: string) => void;
  onHoverCountry: (code: string | null) => void;
  onConfirm: () => void;
}) {
  const [regionOpen, setRegionOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollTop, setScrollTop] = useState(0);
  const listRef = useRef<HTMLDivElement | null>(null);

  const selectedSet = useMemo(
    () => new Set(selectedCodes.map((c) => c.toUpperCase())),
    [selectedCodes]
  );

  const filteredSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matches = COUNTRIES_KA.filter((c) => {
      if (region !== "all" && c.region !== region) return false;
      if (!q) return true;
      return (
        c.nameKa.toLowerCase().includes(q) ||
        c.searchAliases.some((a) => a.toLowerCase().includes(q))
      );
    });

    const rank = (c: CountryMetaKa) => {
      if (selectedSet.has(c.iso2)) return 0;
      if (c.neighborOfGeorgia || c.isG7) return 1;
      return 2;
    };

    return matches.sort((a, b) => {
      if (q) {
        const aKa = a.nameKa.toLowerCase().startsWith(q) ? 0 : 1;
        const bKa = b.nameKa.toLowerCase().startsWith(q) ? 0 : 1;
        if (aKa !== bKa) return aKa - bKa;
      }
      const rDiff = rank(a) - rank(b);
      if (rDiff !== 0) return rDiff;
      return georgianCollator.compare(a.nameKa, b.nameKa);
    });
  }, [searchQuery, region, selectedSet]);

  const currentRegionLabel =
    REGION_OPTIONS.find((r) => r.key === region)?.labelKa ?? "ყველა რეგიონი";
  const atLimit = selectedCodes.length >= maxSelected;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (filteredSorted.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => {
        const next = Math.min(prev + 1, filteredSorted.length - 1);
        const bottomEdge = (next + 1) * ROW_HEIGHT;
        if (
          listRef.current &&
          bottomEdge > listRef.current.scrollTop + VIEWPORT_HEIGHT
        ) {
          listRef.current.scrollTop = bottomEdge - VIEWPORT_HEIGHT;
        }
        return next;
      });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => {
        const next = Math.max(prev - 1, 0);
        const topEdge = next * ROW_HEIGHT;
        if (listRef.current && topEdge < listRef.current.scrollTop) {
          listRef.current.scrollTop = topEdge;
        }
        return next;
      });
    } else if (e.key === " ") {
      e.preventDefault();
      const target = filteredSorted[activeIndex];
      if (target) onToggleCountry(target.iso2);
    } else if (e.key === "Enter") {
      e.preventDefault();
      onConfirm();
    }
  };

  const totalHeight = filteredSorted.length * ROW_HEIGHT;
  const startIdx = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const endIdx = Math.min(
    filteredSorted.length,
    Math.ceil((scrollTop + VIEWPORT_HEIGHT) / ROW_HEIGHT) + OVERSCAN
  );
  const visibleItems = filteredSorted.slice(startIdx, endIdx);

  return (
    <div className="space-y-2.5">
      <div className="space-y-1">
        <div className="text-[11px] font-medium tracking-wide text-[#94A3B8]">
          რეგიონი
        </div>
        <div className="relative">
          <button
            type="button"
            onClick={() => setRegionOpen((o) => !o)}
            aria-expanded={regionOpen}
            aria-haspopup="listbox"
            className="flex h-9 w-full items-center justify-between rounded-[12px] border border-white/10 bg-[#0D1220] px-3 text-left text-[12px] font-medium text-[#E2E8F0] transition-colors duration-150 hover:border-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B729]"
          >
            <span className="truncate">{currentRegionLabel}</span>
            <span
              className="ml-2 text-[10px] text-[#94A3B8]"
              aria-hidden="true"
            >
              {regionOpen ? "▲" : "▼"}
            </span>
          </button>

          {regionOpen && (
            <ul
              role="listbox"
              aria-label="რეგიონის ფილტრი"
              className="absolute left-0 right-0 z-30 mt-1 max-h-52 overflow-y-auto rounded-[12px] border border-white/15 bg-[#0D1220] p-1 shadow-xl"
            >
              {REGION_OPTIONS.map((opt) => {
                const active = opt.key === region;
                return (
                  <li key={opt.key} role="option" aria-selected={active}>
                    <button
                      type="button"
                      onClick={() => {
                        onRegionChange(opt.key);
                        setRegionOpen(false);
                        setActiveIndex(0);
                        setScrollTop(0);
                        if (listRef.current) listRef.current.scrollTop = 0;
                      }}
                      className={[
                        "flex w-full items-center justify-between rounded-[10px] px-2.5 py-2 text-left text-[12px] transition-colors duration-150",
                        active
                          ? "bg-[#F5B729]/15 font-semibold text-[#F5B729]"
                          : "text-[#E2E8F0] hover:bg-white/[0.05]",
                      ].join(" ")}
                    >
                      <span className="truncate">{opt.labelKa}</span>
                      {active && <span aria-hidden="true">✓</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-1.5 py-1" style={{ height: VIEWPORT_HEIGHT }}>
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="flex h-10 animate-pulse items-center justify-between rounded-[12px] border border-white/5 bg-[#0D1220]/70 px-3"
            >
              <div className="flex items-center gap-2.5">
                <div className="h-4 w-4 rounded bg-white/10" />
                <div className="h-4 w-5 rounded bg-white/10" />
                <div className="h-3.5 w-28 rounded bg-white/10" />
              </div>
              <div className="h-3.5 w-14 rounded bg-white/10" />
            </div>
          ))}
        </div>
      ) : filteredSorted.length === 0 ? (
        <div
          className="flex items-center justify-center rounded-[12px] border border-white/10 bg-[#0D1220]/60 px-4 text-center text-[13px] text-[#94A3B8]"
          style={{ height: VIEWPORT_HEIGHT }}
        >
          ქვეყანა ვერ მოიძებნა
        </div>
      ) : (
        <div
          ref={listRef}
          role="listbox"
          aria-multiselectable="true"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
          style={{ height: VIEWPORT_HEIGHT }}
          className="relative overflow-y-auto rounded-[12px] border border-white/10 bg-[#0D1220]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B729]"
        >
          <div style={{ height: totalHeight, position: "relative" }}>
            {visibleItems.map((country, offset) => {
              const index = startIdx + offset;
              const checked = selectedSet.has(country.iso2);
              const disabled = !checked && atLimit;
              const isFocusedRow = index === activeIndex;
              const seriesColor = colorByCode[country.iso2] ?? "#F5B729";
              const metric = formatMetricValue(valuesByIso2[country.iso2]);
              const valueToneClass =
                metric.tone === "negative"
                  ? "text-rose-400"
                  : metric.tone === "positive"
                    ? "text-emerald-400"
                    : metric.tone === "neutral"
                      ? "text-[#38B6FF]"
                      : "text-[#64748B]";

              return (
                <div
                  key={country.iso2}
                  role="option"
                  aria-selected={checked}
                  aria-disabled={disabled}
                  title={
                    disabled
                      ? `მიღწეულია მაქსიმუმი (${maxSelected} ქვეყანა)`
                      : `${country.nameKa} — ${metric.text}`
                  }
                  onMouseEnter={() => {
                    setActiveIndex(index);
                    onHoverCountry(country.iso2);
                  }}
                  onMouseLeave={() => onHoverCountry(null)}
                  onClick={() => {
                    if (!disabled) onToggleCountry(country.iso2);
                  }}
                  style={{
                    position: "absolute",
                    top: index * ROW_HEIGHT,
                    left: 0,
                    right: 0,
                    height: ROW_HEIGHT,
                  }}
                  className={[
                    "flex items-center justify-between gap-2 px-2.5 text-[13px] transition-colors duration-150",
                    disabled
                      ? "cursor-not-allowed opacity-45"
                      : "cursor-pointer",
                    isFocusedRow
                      ? "bg-white/[0.06]"
                      : "hover:bg-white/[0.04]",
                  ].join(" ")}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      style={{
                        borderColor: checked
                          ? seriesColor
                          : "rgba(255,255,255,0.28)",
                        backgroundColor: checked
                          ? seriesColor
                          : "transparent",
                        color: "#070A12",
                      }}
                      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border text-[11px] font-bold transition-colors duration-150"
                    >
                      {checked ? "✓" : ""}
                    </span>
                    <span
                      className="shrink-0 text-[15px]"
                      aria-hidden="true"
                    >
                      {iso2ToFlagEmoji(country.iso2)}
                    </span>
                    <span className="truncate font-medium text-[#F8FAFC]">
                      {country.nameKa}
                    </span>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 text-[12px] font-medium tabular-nums ${valueToneClass}`}
                  >
                    <span>{metric.text}</span>
                    {metric.direction === "up" && (
                      <span aria-hidden="true" className="text-[10px]">
                        ▲
                      </span>
                    )}
                    {metric.direction === "down" && (
                      <span aria-hidden="true" className="text-[10px]">
                        ▼
                      </span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
