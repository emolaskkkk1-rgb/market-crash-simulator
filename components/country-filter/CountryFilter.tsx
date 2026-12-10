"use client";

import React, { useEffect, useRef, useState } from "react";
import { RegionKey } from "./countries.ka";
import { CountryList, CountryValuesMap } from "./CountryList";
import { QuickGroups } from "./QuickGroups";

export function CountryFilter({
  selectedCodes,
  colorByCode,
  maxSelected,
  valuesByIso2,
  loading = false,
  limitWarning,
  canUndoClear = false,
  externalOpen,
  onExternalOpenHandled,
  onToggleCountry,
  onClearAll,
  onUndoClear,
  onDismissUndo,
  onToggleGroup,
  onHoverCountry,
}: {
  selectedCodes: string[];
  colorByCode: Record<string, string>;
  maxSelected: number;
  valuesByIso2: CountryValuesMap;
  loading?: boolean;
  limitWarning?: string | null;
  canUndoClear?: boolean;
  externalOpen?: boolean;
  onExternalOpenHandled?: () => void;
  onToggleCountry: (code: string) => void;
  onRemoveCountry?: (code: string) => void;
  onClearAll: () => void;
  onUndoClear: () => void;
  onDismissUndo: () => void;
  onToggleGroup: (codes: string[], labelKa: string) => void;
  onHoverCountry: (code: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [region, setRegion] = useState<RegionKey>("all");

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (externalOpen) {
      setOpen(true);
      onExternalOpenHandled?.();
    }
  }, [externalOpen, onExternalOpenHandled]);

  const closePopover = () => {
    setOpen(false);
    onDismissUndo();
  };

  useEffect(() => {
    if (!open) return;
    window.requestAnimationFrame(() => searchInputRef.current?.focus());

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closePopover();
      }
    };

    const handleOutsideClick = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        onDismissUndo();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [open, onDismissUndo]);

  return (
    <div ref={wrapperRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-[#F5B729]/70 bg-[#F5B729]/10 px-3.5 text-[12px] font-semibold text-[#F5B729] transition-all duration-150 hover:border-[#F5B729] hover:bg-[#F5B729]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B729]"
      >
        <span aria-hidden="true">▼</span>
        <span>ქვეყნების ფილტრი ({selectedCodes.length})</span>
        <span aria-hidden="true" className="text-[10px]">
          {open ? "▲" : "▼"}
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="ქვეყნების ფილტრი"
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[76vh] w-full flex-col overflow-hidden rounded-t-[14px] border border-white/15 bg-[#0A0F1D] shadow-2xl sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[370px] sm:rounded-[14px]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
            <div className="text-[13px] font-semibold text-[#F8FAFC]">
              აირჩიეთ ქვეყნები შესადარებლად
            </div>
            <span className="rounded-md border border-white/10 bg-[#0D1220] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#CBD5E1]">
              {selectedCodes.length} / {maxSelected}
            </span>
          </div>

          {canUndoClear && (
            <div className="flex items-center justify-between gap-2 border-b border-[#F5B729]/30 bg-[#F5B729]/10 px-4 py-1.5 text-[11px] text-[#FDE68A]">
              <span>შერჩეული ქვეყნები გასუფთავდა</span>
              <button
                type="button"
                onClick={onUndoClear}
                className="rounded bg-[#F5B729] px-2 py-0.5 font-semibold text-[#070A12]"
              >
                გაუქმება
              </button>
            </div>
          )}

          {limitWarning && (
            <div
              role="alert"
              className="border-b border-amber-400/30 bg-amber-500/15 px-4 py-1.5 text-[11px] font-medium text-amber-200"
            >
              {limitWarning}
            </div>
          )}

          <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ძებნა ქართულად (მაგ. საქართველო)..."
              aria-label="ძებნა ქართულად"
              className="h-9 w-full rounded-[10px] border border-[#F5B729]/50 bg-[#0D1220] px-3 text-[12px] text-[#F8FAFC] placeholder-[#64748B] focus:border-[#F5B729] focus:outline-none"
            />

            <QuickGroups
              selectedCodes={selectedCodes}
              maxSelected={maxSelected}
              onToggleGroup={onToggleGroup}
            />

            <CountryList
              selectedCodes={selectedCodes}
              colorByCode={colorByCode}
              maxSelected={maxSelected}
              searchQuery={searchQuery}
              region={region}
              onRegionChange={setRegion}
              valuesByIso2={valuesByIso2}
              loading={loading}
              onToggleCountry={onToggleCountry}
              onHoverCountry={onHoverCountry}
              onConfirm={closePopover}
            />
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#0D1220] px-4 py-2.5">
            <button
              type="button"
              onClick={onClearAll}
              disabled={selectedCodes.length === 0}
              className="text-[12px] font-semibold text-[#F5B729] transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
            >
              გასუფთავება
            </button>
            <button
              type="button"
              onClick={closePopover}
              className="inline-flex h-8 items-center justify-center rounded-[10px] bg-[#38B6FF] px-4 text-[12px] font-semibold text-[#070A12] transition-colors hover:bg-[#5CC4FF]"
            >
              მზადაა
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
