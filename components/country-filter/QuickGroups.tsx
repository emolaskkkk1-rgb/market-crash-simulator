"use client";

import React from "react";
import { QUICK_GROUPS, QuickGroupDef } from "./countries.ka";

export function QuickGroups({
  selectedCodes,
  maxSelected,
  onToggleGroup,
}: {
  selectedCodes: string[];
  maxSelected: number;
  onToggleGroup: (codes: string[], labelKa: string) => void;
}) {
  const selectedSet = new Set(selectedCodes);

  return (
    <div
      role="group"
      aria-label="სწრაფი ჯგუფები"
      className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
    >
      {QUICK_GROUPS.map((group: QuickGroupDef) => {
        const isActive = group.codes.every((c) => selectedSet.has(c));
        const missingCount = group.codes.filter(
          (c) => !selectedSet.has(c)
        ).length;
        const wouldExceed =
          !isActive && selectedCodes.length + missingCount > maxSelected;

        return (
          <button
            key={group.id}
            type="button"
            onClick={() => onToggleGroup(group.codes, group.labelKa)}
            aria-pressed={isActive}
            className={[
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[10px] border px-2.5 text-[12px] font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B729]",
              isActive
                ? "border-[#F5B729] bg-[#F5B729]/15 text-[#F5B729]"
                : wouldExceed
                  ? "border-white/10 bg-[#0D1220] text-[#94A3B8] hover:border-amber-400/60"
                  : "border-white/10 bg-[#0D1220] text-[#E2E8F0] hover:border-white/25 hover:bg-white/[0.04]",
            ].join(" ")}
          >
            <span className="text-[#94A3B8]">+</span>
            <span>{group.labelKa}</span>
            <span
              className={[
                "rounded-full px-1.5 py-0.2 text-[10px] font-semibold tabular-nums",
                isActive
                  ? "bg-[#F5B729]/25 text-[#F5B729]"
                  : "bg-white/[0.08] text-[#CBD5E1]",
              ].join(" ")}
            >
              {group.codes.length}
            </span>
          </button>
        );
      })}
    </div>
  );
}
