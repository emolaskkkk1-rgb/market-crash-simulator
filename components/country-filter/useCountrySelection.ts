"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  COUNTRY_BY_ISO2,
  MAX_SELECTED_COUNTRIES,
  SERIES_PALETTE,
} from "./countries.ka";

const STORAGE_KEY = "crashlab.selectedCountries.v1";
const DEFAULT_SELECTION = ["GE", "US", "AM"];

function normalizeCode(code: string): string | null {
  const up = code.trim().toUpperCase();
  return COUNTRY_BY_ISO2[up] ? up : null;
}

function readInitialSelection(maxCount: number): string[] {
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("c");
    if (fromUrl) {
      const parsed = fromUrl
        .split(",")
        .map(normalizeCode)
        .filter((x): x is string => Boolean(x));
      const unique = Array.from(new Set(parsed)).slice(0, maxCount);
      if (unique.length > 0) return unique;
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          const parsed = arr
            .map((v) => (typeof v === "string" ? normalizeCode(v) : null))
            .filter((x): x is string => Boolean(x));
          const unique = Array.from(new Set(parsed)).slice(0, maxCount);
          if (unique.length > 0) return unique;
        }
      }
    } catch {}
  }
  return DEFAULT_SELECTION.slice(0, maxCount);
}

export function useCountrySelection(
  options: { maxSelected?: number; activeYear?: number | string } = {}
) {
  const maxSelected = options.maxSelected ?? MAX_SELECTED_COUNTRIES;
  const [selectedCodes, setSelectedCodes] = useState<string[]>(() =>
    readInitialSelection(maxSelected)
  );
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [previousSelection, setPreviousSelection] = useState<string[] | null>(
    null
  );
  const [limitWarning, setLimitWarning] = useState<string | null>(null);
  const warningTimerRef = useRef<number | null>(null);

  const triggerWarning = useCallback((msg: string) => {
    setLimitWarning(msg);
    if (warningTimerRef.current) window.clearTimeout(warningTimerRef.current);
    warningTimerRef.current = window.setTimeout(
      () => setLimitWarning(null),
      3200
    );
  }, []);

  useEffect(
    () => () => {
      if (warningTimerRef.current) window.clearTimeout(warningTimerRef.current);
    },
    []
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedCodes));
    } catch {}
    const url = new URL(window.location.href);
    if (selectedCodes.length > 0) url.searchParams.set("c", selectedCodes.join(","));
    else url.searchParams.delete("c");
    if (options.activeYear !== undefined) {
      url.searchParams.set("y", String(options.activeYear));
    }
    window.history.replaceState({}, "", url.toString());
  }, [selectedCodes, options.activeYear]);

  const colorByCode = useMemo(() => {
    const map: Record<string, string> = {};
    selectedCodes.forEach((code, idx) => {
      map[code] = SERIES_PALETTE[idx % SERIES_PALETTE.length];
    });
    return map;
  }, [selectedCodes]);

  const isSelected = useCallback(
    (code: string) => selectedCodes.includes(code.toUpperCase()),
    [selectedCodes]
  );

  const toggleCountry = useCallback(
    (code: string) => {
      const norm = normalizeCode(code);
      if (!norm) return;
      setSelectedCodes((prev) => {
        if (prev.includes(norm)) {
          setLimitWarning(null);
          return prev.filter((c) => c !== norm);
        }
        if (prev.length >= maxSelected) {
          triggerWarning(`მაქსიმუმ ${maxSelected} ქვეყნის არჩევაა შესაძლებელი`);
          return prev;
        }
        setLimitWarning(null);
        return [...prev, norm];
      });
    },
    [maxSelected, triggerWarning]
  );

  const removeCountry = useCallback((code: string) => {
    const norm = code.toUpperCase();
    setSelectedCodes((prev) => prev.filter((c) => c !== norm));
  }, []);

  const clearAll = useCallback(() => {
    setSelectedCodes((prev) => {
      if (prev.length === 0) return prev;
      setPreviousSelection(prev);
      return [];
    });
  }, []);

  const undoClear = useCallback(() => {
    if (!previousSelection) return;
    setSelectedCodes(previousSelection.slice(0, maxSelected));
    setPreviousSelection(null);
  }, [previousSelection, maxSelected]);

  const dismissUndo = useCallback(() => setPreviousSelection(null), []);

  const toggleGroup = useCallback(
    (groupCodes: string[], groupLabel: string) => {
      const valid = Array.from(
        new Set(
          groupCodes
            .map(normalizeCode)
            .filter((c): c is string => Boolean(c))
        )
      );
      if (valid.length === 0) return;

      setSelectedCodes((prev) => {
        const allPresent = valid.every((c) => prev.includes(c));
        if (allPresent) {
          setLimitWarning(null);
          return prev.filter((c) => !valid.includes(c));
        }
        const toAdd = valid.filter((c) => !prev.includes(c));
        if (prev.length + toAdd.length > maxSelected) {
          triggerWarning(
            `ჯგუფი „${groupLabel}“ (${valid.length}) გადააჭარბებს ${maxSelected}-ქვეყნიან ლიმიტს`
          );
          return prev;
        }
        setLimitWarning(null);
        return [...prev, ...toAdd];
      });
    },
    [maxSelected, triggerWarning]
  );

  return {
    selectedCodes,
    colorByCode,
    hoveredCode,
    setHoveredCode,
    isSelected,
    toggleCountry,
    removeCountry,
    clearAll,
    undoClear,
    dismissUndo,
    canUndoClear: Boolean(previousSelection && previousSelection.length > 0),
    toggleGroup,
    limitWarning,
    maxSelected,
  };
}
