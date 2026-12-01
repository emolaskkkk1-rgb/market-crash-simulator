---
name: fintech-ui-polish
description: Design system, visual hierarchy, and accessible micro-interactions for Market Crash Simulator.
---

# FinTech Dark-Mode UI & Accessibility Skill

## Visual Hierarchy & Palette
- **Background:** `#07090E` (Deep Obsidian) with subtle 48px grid overlay.
- **Primary Accent:** `#F59E0B` (Amber) for primary actions, risk alerts, and AI agent highlights.
- **Secondary Accent:** `#38BDF8` (Sky Blue) for macroeconomic data (World Bank & Our World in Data).
- **Card Surface:** `#0D1017` with `1px solid rgba(255,255,255,0.08)` border and backdrop blur.

## Motion & Accessibility Rules
- Keep transitions lightweight (`transition-all duration-200`) so mobile performance and readability are never degraded.
- Ensure high contrast ratios for financial figures (Emerald `#34D399` for gains/FX buffers, Rose `#FB7185` for drawdowns).
- Always include explicit data attribution (FRED, World Bank Open Data, Our World in Data) and a clear educational disclaimer.
