"use client";

import React, { useEffect, useRef, useState } from "react";
import { RegionKey } from "./countries.ka";
import { CountryList, CountryValuesMap } from "./CountryList";
import { QuickGroups } from "./QuickGroups";

const FOCUSABLE_SELECTOR =
  "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"]):not([disabled])";

export function CountryFilter({
  selectedCodes,
  colorByCode,
  maxSelected,
  valuesByIso2,
  loading = false,
  limitWarning,
  canUndoClear = false,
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
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const closePopover = () => {
    setOpen(false);
    onDismissUndo();
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  };

  useEffect(() => {
    if (!open) return;
    window.requestAnimationFrame(() => searchInputRef.current?.focus());

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closePopover();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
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
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="inline-flex h-9 items-center gap-2 rounded-[12px] border border-[#F5B729]/60 bg-[#F5B729]/15 px-3.5 text-[12px] font-semibold text-[#F5B729] transition-all duration-150 hover:border-[#F5B729] hover:bg-[#F5B729]/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B729]"
      >
        <span>ქვეყნების ფილტრი ({selectedCodes.length})</span>
      </button>

      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="ქვეყნების ფილტრი"
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[70vh] w-full flex-col overflow-hidden rounded-t-[16px] border border-white/15 bg-[#0A0F1D] shadow-2xl transition-all duration-150 sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[360px] sm:rounded-[16px]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#0D1220] px-4 py-3">
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold text-[#F8FAFC]">
                აირჩიეთ ქვეყნები შესადარებლად
              </div>
              <div className="text-[11px] font-medium tabular-nums text-[#94A3B8]">
                {selectedCodes.length} / {maxSelected}
              </div>
            </div>
            <button
              type="button"
              onClick={onClearAll}
              disabled={selectedCodes.length === 0}
              className="shrink-0 rounded-[10px] border border-white/10 bg-[#070A12] px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] transition-colors duration-150 hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B729]"
            >
              გასუფთავება
            </button>
          </div>

          {canUndoClear && (
            <div
              role="status"
              className="flex items-center justify-between gap-2 border-b border-[#F5B729]/30 bg-[#F5B729]/10 px-4 py-2 text-[11px] text-[#FDE68A]"
            >
              <span>შერჩეული ქვეყნები გასუფთავდა</span>
              <button
                type="button"
                onClick={onUndoClear}
                className="rounded-md bg-[#F5B729] px-2 py-0.5 font-semibold text-[#070A12] transition-opacity duration-150 hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                გაუქმება (Undo)
              </button>
            </div>
          )}

          {limitWarning && (
            <div
              role="alert"
              className="border-b border-amber-400/30 bg-amber-500/15 px-4 py-2 text-[11px] font-medium text-amber-200"
            >
              {limitWarning}
            </div>
          )}

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
            <div className="sticky top-0 z-20 -mx-4 space-y-1 bg-[#0A0F1D]/95 px-4 pb-1.5 pt-0.5 backdrop-blur-sm">
              <label
                htmlFor="crashlab-country-search"
                className="block text-[11px] font-medium tracking-wide text-[#94A3B8]"
              >
                ძებნა
              </label>
              <input
                id="crashlab-country-search"
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ძებნა ქართულად (მაგ. საქართველო)..."
                className="h-9 w-full rounded-[12px] border border-white/10 bg-[#0D1220] px-3 text-[12px] text-[#F8FAFC] placeholder-[#64748B] transition-colors duration-150 focus:border-[#F5B729] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B729]"
              />
            </div>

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
            <span className="text-[11px] text-[#94A3B8]">
              შეადარეთ მაქსიმუმ {maxSelected} ქვეყანა
            </span>
            <button
              type="button"
              onClick={closePopover}
              className="inline-flex h-8 items-center justify-center rounded-[12px] bg-[#38B6FF] px-3.5 text-[12px] font-semibold text-[#070A12] transition-colors duration-150 hover:bg-[#5CC4FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38B6FF]"
            >
              მზადაა
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
