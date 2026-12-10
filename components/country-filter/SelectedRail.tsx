"use client";

import React from "react";
import { COUNTRY_BY_ISO2 } from "./countries.ka";

export function SelectedRail({
  selectedCodes,
  colorByCode,
  onRemoveCountry,
  onHoverCountry,
}: {
  selectedCodes: string[];
  colorByCode: Record<string, string>;
  onRemoveCountry: (code: string) => void;
  onHoverCountry?: (code: string | null) => void;
}) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      <div className="mb-2 flex items-center justify-between text-[12px] font-semibold tracking-tight text-[#CBD5E1]">
        <span>შერჩეული ქვეყნები</span>
        <span className="font-mono text-[10px] font-normal text-[#94A3B8]">
          {selectedCodes.length}
        </span>
      </div>

      {selectedCodes.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-white/10 bg-[#070A12]/40 p-2.5 text-[12px] leading-relaxed text-[#64748B]">
          აირჩიეთ ქვეყნები შესადარებლად
        </div>
      ) : (
        <div
          role="list"
          aria-label="შერჩეული ქვეყნები"
          className="flex flex-col gap-2 overflow-y-auto pr-0.5"
        >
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
                title={isGeorgia ? `${nameKa} (მთავარი)` : nameKa}
                onMouseEnter={() => onHoverCountry?.(upper)}
                onMouseLeave={() => onHoverCountry?.(null)}
                className="flex h-8 w-full min-w-0 items-center justify-between gap-1.5 rounded-[12px] border border-white/10 bg-[#0D1220] px-2.5 text-[12px] text-[#F8FAFC] transition-colors duration-150 hover:border-white/25"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: dotColor }}
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                  />
                  <span className="truncate font-medium">{nameKa}</span>
                  {isGeorgia && (
                    <span className="shrink-0 rounded-md bg-[#F5B729]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#F5B729]">
                      მთავარი
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveCountry(upper)}
                  aria-label={`წაშალე ${nameKa}`}
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[#94A3B8] transition-colors duration-150 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B729]"
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
