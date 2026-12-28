# Architecture, Design System & Data Methodology

## Layered Pipeline

The application separates raw source data, validation, normalization, calculations, anomaly detection, narrative generation, and presentation:

```
data/filings.json          (Unchanged source-of-truth extract)
        │
        ▼
src/engine/schema.ts       (Runtime validation, defensive JSON parsing, unknown field preservation)
        │
        ▼
src/engine/units.ts        (rupees / lakhs / crores → exact INR + Indian formatting helpers)
src/engine/dates.ts        (ISO + DD/MM/YYYY normalization, Indian FY parsing, gap detection)
        │
        ▼
src/engine/financials.ts   (Deduplication, revised filing precedence, annual series, YoY & margins)
        │
        ▼
src/engine/anomalies.ts    (Deterministic anomaly registry with severity, category, status)
        │
        ▼
src/engine/narrative.ts    (Fact-grounded summary paragraph & chronological timeline builder)
        │
        ▼
src/components/*           (Sequence-inspired editorial UI, Recharts, accessible ledger)
```

## Design System (Editorial Corporate Modernism)

Defined in `src/index.css` using CSS custom properties for reuse and consistency:

- **Palette:** Warm ivory canvas (`#FAF9F6`), recessed subtle surface (`#F3F2ED`), pure white layered cards (`#FFFFFF`), deep charcoal ink (`#181918`), muted slate body (`#4A4D49` / `#6C706A`), restrained teal-green financial accent (`#0D6E59`), restrained amber warnings (`#9A5B13`), and restrained crimson critical indicators (`#A32626`).
- **Typography:** `Instrument Serif` (editorial display headings), `Inter` (clean UI & body prose), and `JetBrains Mono` with `tabular-nums` (filing IDs, dates, exact INR amounts).
- **Elevation & Borders:** Depth via layering and crisp 1px borders (`#E6E4DC` / `#D3D0C5`) rather than heavy drop shadows.
- **Motion:** Subtle `fs-enter` fade-up, hover transitions, smooth anchor scroll, and full `@media (prefers-reduced-motion: reduce)` support. Zero heavy animation dependencies.

## Reusable UI Components

- `Header.tsx` — Minimal sticky navigation with scroll-aware active section indicator (`IntersectionObserver`), original FileSure geometric mark, and collapsible mobile navigation drawer.
- `SectionHeading.tsx` — Consistent eyebrow, serif display title, supporting description, and optional right-aligned action/tab slot.
- `Badge.tsx` — Restrained rectangular status badges (`neutral`, `green`, `amber`, `red`, `charcoal`).
- `CompanyOverviewSection.tsx` — Asymmetric editorial hero paired with a bespoke financial snapshot card, inline trajectory strip, and horizontal corporate metadata ledger.
- `FinancialHighlights.tsx` — Hairline-divided 4-column performance strip disclosing the FY 2023–24 unit flag and 2-year reference growth comparison.
- `FinancialChart.tsx` — Interactive Recharts visualization with `Revenue & Profit` / `Profit / Loss Focus` toggle, interactive **Inspect Financial Year** strip, contextual audit callouts, and accessible data-table toggle.
- `CompanyTimeline.tsx` — Two-column editorial chronology separating filing date from financial year with underline filter tabs.
- `DataQualitySection.tsx` — Four-tier audit registry (**Critical Unresolved**, **High Unresolved**, **Resolved**, **Informational**) with expandable explanations detailing *What was detected*, *Why it matters*, *Engine handling & status*, and *What can & cannot be concluded*.
- `FilingRegister.tsx` — Searchable, filterable, sortable source ledger with expandable raw-field detail rows on desktop and stacked card layout on mobile.
- `MethodologySection.tsx` — Numbered editorial grid (`01`–`06`) summarizing normalization, calculations, deduplication, revisions, missing years, and limitations.

## Key Engineering Decisions

1. **Zero Silent Data Correction:** `S1239` (FY 2023–24) is preserved strictly **as filed** (`8.91` lakhs = `₹8,91,000`), flagged as a critical unresolved issue, and paired with a transparent 2-year reference growth comparison (FY 2022–23 → FY 2024–25: `+76.3%`).
2. **Duplicate Detection by ID + Normalized Content:** Fingerprinting normalized ISO dates and INR amounts catches `S1081` despite `29/10/2019` vs `2019-10-29`, counting it once while preserving both raw rows.
3. **Explicit Missing Periods:** Absent financial years (`2020-21`) are materialized as `isMissing: true` entries with `null` values so charts never imply zero.
4. **Responsive Integrity:** Tested for zero horizontal overflow from `360px` small mobile through `1440px` desktop, with deliberate stacked card views on mobile (`< md`).
