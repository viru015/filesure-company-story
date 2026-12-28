# Architecture & Data Methodology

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
src/components/*           (Editorial React UI, Recharts visualization, accessible register)
```

## Key Engineering Decisions

1. **Zero Silent Data Correction:** When `S1239` (FY 2023–24) reported `8.91` lakhs between `₹6.38 Cr` (FY 2022–23) and `₹11.25 Cr` (FY 2024–25) with an identical ~8.6% profit margin, we deliberately refused to silently convert it to crores. The source data is preserved as filed, flagged as a critical unresolved issue, and paired with a transparent 2-year reference growth comparison (FY 2022–23 → FY 2024–25: `+76.3%`).
2. **Duplicate Detection by ID + Normalized Content:** Comparing raw strings would have failed to detect the `S1081` duplicate because one copy used `29/10/2019` and the other used `2019-10-29`. Fingerprinting normalized ISO dates and INR amounts resolves this deterministically while keeping conflicting same-ID records unmerged.
3. **Explicit Missing Periods:** Absent financial years (`2020-21`) are materialized as `isMissing: true` entries with `null` values so charts render blank gaps instead of misleading zero bars, and subsequent growth notes explicitly disclose the skipped year.
4. **Mobile-First Table Strategy:** The Filing Register renders a sortable table on `md+` screens and a dedicated stacked card list on mobile (`< md`), eliminating cramped horizontal scrolling at 360px and 390px viewports.
