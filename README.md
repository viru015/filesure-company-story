# FileSure | Company Story

An independent, production-ready web application that transforms **Tarangini Packaging Private Limited**'s fictional MCA-style filings into a clear, trustworthy, audit-friendly company story—readable by a business owner, CA, or lawyer in about one minute.

> **Fictional Data Notice:** As stated in the source dataset (`data/filings.json`), *"This company and every figure are made up."* All records originate unchanged from `https://careers.filesure.in/public/data/filings.json`.

---

## Key Highlights

- **Deterministic Financial Intelligence Engine (`src/engine/`):** Strict TypeScript pipeline with zero LLM runtime dependencies, zero backend, and zero fabricated numbers.
- **Unit Normalization:** Converts `rupees`, `lakhs` (×1,00,000), and `crores` (×1,00,00,000) to exact INR internally before any aggregation, comparison, or margin calculation.
- **Audit-First Anomaly Registry:** Explicitly separates **data errors** (e.g., suspected 100× unit-label mismatch in `S1239`, loan repayment preceding registration by 204 days, duplicate `S1081`) from **data-quality notes** (revised FY 2021–22 filing, missing FY 2020–21, mixed units, DD/MM/YYYY dates) and **business events** (net losses in FY 2016–17 and FY 2019–20, high early growth off a small base).
- **No Silent Mutations:**
  - `S1239` (FY 2023–24) is preserved strictly **as filed** (`8.91` lakhs = `₹8,91,000`) and flagged prominently as a suspected `lakhs`-vs-`crores` unit-label error.
  - Missing FY 2020–21 is represented explicitly as a blank gap—never zero.
  - Duplicate `S1081` is counted once in all financial metrics while both raw rows remain inspectable in the Filing Register.
  - Revised FY 2021–22 (`S1171`) is selected as primary while original `S1166` is preserved in the audit trail.

---

## Verified Financial Summary (Normalized to INR)

| Financial Year | Filing ID | Source Unit | Revenue (Exact INR) | Net Profit (Exact INR) | Profit Margin | Notes |
| :--- | :--- | :--- | ---: | ---: | ---: | :--- |
| FY 2016–17 | `S1014` | `rupees` | ₹18,40,000 | −₹3,10,000 | −16.85% | Initial partial year loss |
| FY 2017–18 | `S1042` | `lakhs` | ₹96,40,000 | ₹4,10,000 | 4.25% | Turned profitable |
| FY 2018–19 | `S1081` | `lakhs` | ₹2,14,70,000 | ₹18,20,000 | 8.48% | Deduplicated (2 raw rows) |
| FY 2019–20 | `S1129` | `lakhs` | ₹1,98,30,000 | −₹22,60,000 | −11.40% | Filed Jan 2021 (out of ID order) |
| FY 2020–21 | — | — | *Missing* | *Missing* | — | No filing on record |
| FY 2021–22 | `S1171` | `lakhs` | ₹4,12,90,000 | ₹29,80,000 | 7.22% | **Revised** (supersedes `S1166`) |
| FY 2022–23 | `S1204` | `crores` | ₹6,38,00,000 | ₹54,00,000 | 8.46% | Unit switched to crores |
| FY 2023–24 | `S1239` | `lakhs` | ₹8,91,000 | ₹77,000 | 8.64% | **Critical Flag:** suspected unit error |
| FY 2024–25 | `S1266` | `lakhs` | ₹11,24,60,000 | ₹1,02,30,000 | 9.10% | Latest reported period |

See [`docs/ANOMALY_REPORT.md`](docs/ANOMALY_REPORT.md) and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for complete findings and engineering notes.

---

## Tech Stack

- **UI:** React 19, TypeScript (strict), Vite 8, Tailwind CSS v4
- **Data Visualization:** Recharts
- **Icons:** Lucide React
- **Testing & Quality:** Vitest, React Testing Library, jsdom, ESLint

---

## Local Development & Verification

```bash
npm install
npm run dev        # Start local dev server
npm run typecheck  # Strict TypeScript check
npm run lint       # ESLint
npm test           # Unit & component test suite
npm run build      # Production build (./dist)
```

---

## Deployment

Deployed automatically to **GitHub Pages** via `.github/workflows/deploy.yml` on every push to `main`. Every deployment runs `typecheck`, `lint`, `test`, and `build` before publishing.

---

## Known Limitations

- The application evaluates the static extract in `data/filings.json`; there is no backend database, user authentication, or live MCA API integration.
- **FY 2023–24 (`S1239`)** unit-label discrepancy cannot be authoritatively corrected without original signed financial statements or an amended filing.
- **Loan chronology contradiction (`S1190` / `S1102`)** cannot be explained from the extract alone and remains explicitly unresolved.
- Annual return coverage is partial (FY 2016–17, FY 2017–18, and FY 2022–23 only), so intermediate shareholder changes cannot be reconstructed.

---

## AI Conversation Evidence

Antigravity does not provide native public shareable conversation URLs. Instead, the genuine, unedited exported transcript is publicly accessible without authentication:

- **Evidence Index & Export Notes:** [`ai-chats/README.md`](ai-chats/README.md)
- **Readable Chat Viewer (GitHub Pages):** https://viru015.github.io/filesure-company-story/chat/
- **Exported Markdown Transcript:** [`ai-chats/antigravity-session.md`](ai-chats/antigravity-session.md)
- **AI Development Review:** [`docs/AI_DEVELOPMENT_REVIEW.md`](docs/AI_DEVELOPMENT_REVIEW.md)
