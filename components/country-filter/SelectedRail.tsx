"use client";

import React from "react";
import { COUNTRY_BY_ISO2, MAX_SELECTED_COUNTRIES } from "./countries.ka";

export function SelectedRail({
  selectedCodes,
  colorByCode,
  onRemoveCountry,
  onHoverCountry,
  onOpenFilter,
}: {
  selectedCodes: string[];
  colorByCode: Record<string, string>;
  onRemoveCountry: (code: string) => void;
  onHoverCountry?: (code: string | null) => void;
  onOpenFilter?: () => void;
}) {
  return (
    <div className="flex h-full w-full flex-col justify-between overflow-hidden">
      <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-[13px] font-semibold text-[#F8FAFC]">
            შერჩეული ქვეყნები
          </span>
          <span className="rounded-md border border-white/10 bg-[#0D1220] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#CBD5E1]">
            {selectedCodes.length} / {MAX_SELECTED_COUNTRIES}
          </span>
        </div>

        <div role="list" aria-label="შერჩეული ქვეყნები" className="space-y-2">
          {selectedCodes.map((code) => {
            const upper = code.toUpperCase();
            const meta = COUNTRY_BY_ISO2[upper];
            const nameKa = meta?.nameKa ?? upper;
            const dotColor = colorByCode[upper] ?? "#F5B729";
            const isGeorgia = upper === "GE";

            return (
              <div
                key={upper}
                role="listitem"
                onMouseEnter={() => onHoverCountry?.(upper)}
                onMouseLeave={() => onHoverCountry?.(null)}
                style={{
                  borderColor: `${dotColor}55`,
                  backgroundColor: `${dotColor}12`,
                }}
                className="flex h-10 w-full min-w-0 items-center justify-between gap-2 rounded-[10px] border px-3 text-[13px] text-[#F8FAFC] transition-colors duration-150"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: dotColor }}
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                  />
                  <span className="truncate font-semibold">{nameKa}</span>
                  {isGeorgia && (
                    <span className="shrink-0 rounded bg-[#F5B729]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#F5B729]">
                      მთავარი
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveCountry(upper)}
                  aria-label={`წაშალე ${nameKa}`}
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-[#94A3B8] transition-colors duration-150 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B729]"
                >
                  ×
                </button>
              </div>
            );
          })}

          {selectedCodes.length < MAX_SELECTED_COUNTRIES && (
            <button
              type="button"
              onClick={() => onOpenFilter?.()}
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-white/20 bg-transparent px-3 text-[12px] font-medium text-[#CBD5E1] transition-colors duration-150 hover:border-[#F5B729]/70 hover:text-[#F5B729] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B729]"
            >
              <span>+ ქვეყნის დამატება</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 pt-1 text-[11px] text-[#64748B]">
        შეადარეთ მაქსიმუმ {MAX_SELECTED_COUNTRIES} ქვეყანა
      </div>
    </div>
  );
}
