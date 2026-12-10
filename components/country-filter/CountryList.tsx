"use client";

import React, { useMemo, useState } from "react";
import {
  COUNTRIES_KA,
  CountryMetaKa,
  georgianCollator,
  RegionKey,
  REGION_OPTIONS,
} from "./countries.ka";

export type CountryValuesMap = Record<string, number | null | undefined>;

function formatMetric(val: number | null | undefined) {
  if (val === null || val === undefined || Number.isNaN(val)) {
    return {
      text: "—",
      symbol: "●",
      bg: "bg-slate-500/15",
      textCol: "text-slate-400",
    };
  }
  const sign = val > 0 ? "+" : "";
  const text = `${sign}${val.toFixed(2)}%`;
  if (val < 0) {
    return {
      text,
      symbol: "▼",
      bg: "bg-rose-500/15",
      textCol: "text-rose-400",
    };
  }
  if (val > 5) {
    return {
      text,
      symbol: "▲",
      bg: "bg-emerald-500/15",
      textCol: "text-emerald-400",
    };
  }
  return {
    text,
    symbol: "●",
    bg: "bg-sky-500/15",
    textCol: "text-[#38B6FF]",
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

  const selectedSet = useMemo(
    () => new Set(selectedCodes.map((c) => c.toUpperCase())),
    [selectedCodes]
  );

  const { selectedRows, recommendedRows, otherRows } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matches = COUNTRIES_KA.filter((c) => {
      if (region !== "all" && c.region !== region) return false;
      if (!q) return true;
      return (
        c.nameKa.toLowerCase().includes(q) ||
        c.searchAliases.some((a) => a.toLowerCase().includes(q))
      );
    });

    const byKa = (a: CountryMetaKa, b: CountryMetaKa) => {
      if (q) {
        const aStart = a.nameKa.toLowerCase().startsWith(q) ? 0 : 1;
        const bStart = b.nameKa.toLowerCase().startsWith(q) ? 0 : 1;
        if (aStart !== bStart) return aStart - bStart;
      }
      return georgianCollator.compare(a.nameKa, b.nameKa);
    };

    const sel = matches.filter((c) => selectedSet.has(c.iso2)).sort(byKa);
    const rec = matches
      .filter((c) => !selectedSet.has(c.iso2) && (c.neighborOfGeorgia || c.isG7))
      .sort(byKa);
    const oth = matches
      .filter((c) => !selectedSet.has(c.iso2) && !c.neighborOfGeorgia && !c.isG7)
      .sort(byKa);

    return { selectedRows: sel, recommendedRows: rec, otherRows: oth };
  }, [searchQuery, region, selectedSet]);

  const currentRegionLabel =
    REGION_OPTIONS.find((r) => r.key === region)?.labelKa ?? "ყველა რეგიონი";
  const atLimit = selectedCodes.length >= maxSelected;
  const totalCount =
    selectedRows.length + recommendedRows.length + otherRows.length;

  const renderRow = (country: CountryMetaKa, isSelectedSection: boolean) => {
    const checked = selectedSet.has(country.iso2);
    const disabled = !checked && atLimit;
    const seriesColor = colorByCode[country.iso2] ?? "#F5B729";
    const metric = formatMetric(valuesByIso2[country.iso2]);

    return (
      <button
        key={country.iso2}
        type="button"
        disabled={disabled}
        onMouseEnter={() => onHoverCountry(country.iso2)}
        onMouseLeave={() => onHoverCountry(null)}
        onClick={() => {
          if (!disabled) onToggleCountry(country.iso2);
        }}
        style={
          checked
            ? {
                borderColor: `${seriesColor}66`,
                backgroundColor: `${seriesColor}14`,
              }
            : undefined
        }
        className={[
          "flex h-10 w-full items-center justify-between gap-2 rounded-[10px] border px-2.5 text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B729]",
          checked
            ? ""
            : disabled
              ? "cursor-not-allowed border-white/5 bg-[#0D1220]/50 opacity-45"
              : "border-white/5 bg-[#0D1220]/80 hover:border-white/15 hover:bg-white/[0.04]",
        ].join(" ")}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            style={{
              borderColor: checked ? seriesColor : "rgba(255,255,255,0.25)",
              backgroundColor: checked ? seriesColor : "transparent",
              color: "#070A12",
            }}
            className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border text-[11px] font-bold"
          >
            {checked ? "✓" : ""}
          </span>
          <span className="shrink-0 rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#CBD5E1]">
            {country.iso2}
          </span>
          <span
            className={[
              "truncate text-[13px] font-medium",
              isSelectedSection || checked ? "text-[#F8FAFC]" : "text-[#E2E8F0]",
            ].join(" ")}
          >
            {country.nameKa}
          </span>
        </div>

        <span
          className={[
            "inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums",
            metric.bg,
            metric.textCol,
          ].join(" ")}
        >
          <span className="text-[9px]" aria-hidden="true">
            {metric.symbol}
          </span>
          <span>{metric.text}</span>
        </span>
      </button>
    );
  };

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <button
          type="button"
          onClick={() => setRegionOpen((o) => !o)}
          aria-expanded={regionOpen}
          className="flex h-9 w-full items-center justify-between rounded-[10px] border border-white/10 bg-[#0D1220] px-3 text-left text-[12px] font-medium text-[#E2E8F0] transition-colors duration-150 hover:border-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B729]"
        >
          <span className="truncate">{currentRegionLabel}</span>
          <span className="ml-2 text-[10px] text-[#94A3B8]" aria-hidden="true">
            {regionOpen ? "▲" : "▼"}
          </span>
        </button>

        {regionOpen && (
          <ul
            role="listbox"
            className="absolute left-0 right-0 z-30 mt-1 max-h-48 overflow-y-auto rounded-[10px] border border-white/15 bg-[#0D1220] p-1 shadow-xl"
          >
            {REGION_OPTIONS.map((opt) => {
              const active = opt.key === region;
              return (
                <li key={opt.key}>
                  <button
                    type="button"
                    onClick={() => {
                      onRegionChange(opt.key);
                      setRegionOpen(false);
                    }}
                    className={[
                      "flex w-full items-center justify-between rounded-[8px] px-2.5 py-1.5 text-left text-[12px]",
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

      {loading ? (
        <div className="space-y-1.5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-10 animate-pulse rounded-[10px] border border-white/5 bg-[#0D1220]/70"
            />
          ))}
        </div>
      ) : totalCount === 0 ? (
        <div className="flex h-36 items-center justify-center rounded-[10px] border border-white/10 bg-[#0D1220]/60 px-4 text-center text-[12px] text-[#94A3B8]">
          ქვეყანა ვერ მოიძებნა
        </div>
      ) : (
        <div className="max-h-[260px] space-y-2.5 overflow-y-auto pr-0.5">
          {selectedRows.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-medium text-[#94A3B8]">
                შერჩეული
              </div>
              <div className="space-y-1.5">
                {selectedRows.map((c) => renderRow(c, true))}
              </div>
            </div>
          )}

          {recommendedRows.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-medium text-[#94A3B8]">
                რეკომენდებული
              </div>
              <div className="space-y-1.5">
                {recommendedRows.map((c) => renderRow(c, false))}
              </div>
            </div>
          )}

          {otherRows.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-medium text-[#94A3B8]">
                ყველა ქვეყანა
              </div>
              <div className="space-y-1.5">
                {otherRows.map((c) => renderRow(c, false))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
