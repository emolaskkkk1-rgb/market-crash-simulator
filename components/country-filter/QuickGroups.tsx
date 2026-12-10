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
    <div className="space-y-1.5">
      <div className="text-[11px] font-medium tracking-wide text-[#94A3B8]">
        სწრაფი ჯგუფები
      </div>
      <div
        role="group"
        aria-label="სწრაფი ჯგუფები"
        className="grid grid-cols-2 gap-1.5"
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
                "flex h-8 w-full items-center justify-between gap-1.5 rounded-[12px] border px-2.5 text-[12px] font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B729]",
                isActive
                  ? "border-[#F5B729] bg-[#F5B729]/15 text-[#F5B729]"
                  : wouldExceed
                    ? "border-amber-500/40 bg-[#0D1220] text-[#94A3B8] hover:border-amber-400/70"
                    : "border-white/10 bg-[#0D1220] text-[#E2E8F0] hover:border-white/25 hover:bg-white/[0.04]",
              ].join(" ")}
            >
              <span className="truncate">{group.labelKa}</span>
              <span
                className={[
                  "shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                  isActive
                    ? "bg-[#F5B729]/25 text-[#F5B729]"
                    : "bg-white/[0.06] text-[#94A3B8]",
                ].join(" ")}
              >
                {group.codes.length}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
