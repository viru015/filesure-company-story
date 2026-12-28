# FileSure | Final End-to-End Acceptance Audit

**Date:** 28 December 2026  
**Repository:** https://github.com/viru015/filesure-company-story  
**Live URL:** https://viru015.github.io/filesure-company-story/  
**Audited Main Commit:** `818786550b0c7dbda65572f20203c6bc68b5e46c`  
**Audit Branch:** `audit/final-end-to-end-acceptance`

---

## 1. Independent Financial Verification

A standalone Node.js verification script parsed `data/filings.json` directly (without importing `src/engine/`). Every figure matched the production engine and rendered UI with **zero mismatches**:

| Financial Year | Filing ID | Raw Source | Normalized Revenue (INR) | Normalized Profit (INR) | Margin | Change vs Prior Reported | Engine Match |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | :--- |
| FY 2016–17 | `S1014` | `1840000 rupees` | `1,840,000` | `-310,000` | `-16.85%` | N/A | **PASS** |
| FY 2017–18 | `S1042` | `96.4 lakhs` | `9,640,000` | `410,000` | `4.25%` | `+423.91%` | **PASS** |
| FY 2018–19 | `S1081` | `214.7 lakhs` | `21,470,000` | `1,820,000` | `8.48%` | `+122.72%` | **PASS** |
| FY 2019–20 | `S1129` | `198.3 lakhs` | `19,830,000` | `-2,260,000` | `-11.40%` | `-7.64%` | **PASS** |
| FY 2020–21 | — | *Absent* | *Missing* | *Missing* | — | — | **PASS** |
| FY 2021–22 | `S1171` | `412.9 lakhs` (Revised) | `41,290,000` | `2,980,000` | `7.22%` | `+108.22%` (skips FY 2020–21) | **PASS** |
| FY 2022–23 | `S1204` | `6.38 crores` | `63,800,000` | `5,400,000` | `8.46%` | `+54.52%` | **PASS** |
| FY 2023–24 | `S1239` | `8.91 lakhs` | `891,000` | `77,000` | `8.64%` | `-98.60%` *(Unit Flag)* | **PASS** |
| FY 2024–25 | `S1266` | `1124.6 lakhs` | `112,460,000` | `10,230,000` | `9.10%` | `+12,521.77%` *(2-yr ref: `+76.27%`)* | **PASS** |

Additional checks:
- **Raw / unique / duplicate counts:** `19` raw, `18` unique, `1` duplicate (`S1081`). Both `S1081` rows remain visible in the Filing Explorer. **PASS**
- **Revision selection:** `S1171` selected for FY 2021–22; `S1166` preserved (`+₹10.0 L` revenue, `−₹1.7 L` profit revision delta). **PASS**
- **Missing period:** FY 2020–21 kept explicitly missing, never zero. **PASS**
- **Suspected unit error (`S1239`):** Preserved strictly as filed (`lakhs`, `₹8,91,000` revenue) without silent correction. **PASS**
- **Loan chronology (`S1190` / `S1102`):** Repayment (`2019-06-30`) precedes registration (`2020-01-20`) by **204 days**; remains unresolved. **PASS**
- **Overall revenue multiple (FY 2016–17 → FY 2024–25):** `61.12×` (displayed `61.1×`). **PASS**
- **Share allotment implied price:** `₹45,00,000 ÷ 15,000 = ₹300/share`. **PASS**

---

## 2. Anomaly Verification (All 15 Entries)

Verified displayed tab counters match actual rendered anomaly cards:
- `All (15)` → **15 cards**
- `Critical Unresolved (2)` → **2 cards** (`ANM-01` `S1239`, `ANM-02` `S1190`/`S1102`)
- `High Unresolved (1)` → **1 card** (`ANM-04` missing FY 2020–21)
- `Resolved (5)` → **5 cards** (`ANM-03`, `ANM-05`, `ANM-06`, `ANM-07`, `ANM-08`)
- `Informational (7)` → **7 cards** (`ANM-09`–`ANM-15`)

Expand/collapse verified (`ANM-03`: `aria-expanded` `"false"` → `"true"` → `"false"`). Unresolved anomalies do not invent causal explanations and explicitly include *Can conclude* / *Cannot conclude* guidance.

---

## 3. Functional UI Testing

| Interaction | Result |
| :--- | :--- |
| 5 Header nav links (`Company Story`, `Financials`, `Timeline`, `Data Quality`, `Filings`) | **PASS** — all present, update hash and active indicator |
| Mobile nav drawer open/close at `360×800` | **PASS** — `aria-expanded` toggles cleanly, all links reachable |
| Chart mode toggle (`Revenue & Profit` ↔ `Profit / Loss Focus`) | **PASS** — `aria-pressed` updates and legend updates |
| FY inspector (`2020-21`, `2021-22`, `2023-24`) | **PASS** — missing, revised, and unit-flag states all verified |
| Data table toggle (`Data table` ↔ `Hide table`) | **PASS** — toggles 9-FY exact-INR table |
| Timeline filters (`All` 19, `Accounts` 13, `Equity & debt` 3, `Board` 3, `Flags & gaps` 7) | **PASS** |
| Anomaly tier filters & expand/collapse | **PASS** |
| Filing search (`S1190` → 1 row; `ZZZZZ_NO_MATCH` → empty state; clear → 19 rows) | **PASS** |
| Filing sort (`ID` asc/desc) | **PASS** |
| Filing duplicate toggle (`Show duplicate rows` unchecked → 18 rows; checked → 19 rows) | **PASS** |
| Filing type filter (`Accounts` → 10 rows) | **PASS** |
| Filing raw detail expansion (`S1239`) | **PASS** |

---

## 4. Responsive Viewport Matrix

All 8 viewports passed `document.documentElement.scrollWidth <= window.innerWidth` with **0 horizontal overflow**:

| Viewport | Overflow | Layout Notes | Status |
| :--- | :--- | :--- | :--- |
| `360×800` | None | Mobile drawer open/close verified; stacked filing cards | **PASS** |
| `375×812` | None | Clean mobile layout | **PASS** |
| `390×844` | None | Clean mobile layout | **PASS** |
| `768×1024` | None | Minor nav link wrapping fixed (moved drawer breakpoint to `lg:`) | **FIXED** |
| `970×770` | None | Single-line header nav, clean table | **PASS** |
| `1024×768` | None | Single-line header nav, clean table | **PASS** |
| `1280×800` | None | Single-line header nav, clean table | **PASS** |
| `1440×900` | None | Single-line header nav, clean table | **PASS** |

---

## 5. Accessibility, Browser & Production Quality

- **Heading hierarchy:** 1 `<h1>`, 5 `<h2>`, 42 `<h3>`, 8 `<h4>` — logical, no skipped levels. **PASS**
- **Broken images:** 0 `<img>` elements (inline SVG/CSS only). **PASS**
- **Console errors:** 0 observed. **PASS**
- **Network requests:** All HTTP 200 (0 failed). **PASS**
- **Live assets:** `/filesure-company-story/assets/index-DjH5vvqI.js` (`200 OK`) and `index-BadDfqPd.css` (`200 OK`). **PASS**
- **GitHub Pages:** Public, `https_enforced: true`, workflow deploy run `52292529038` succeeded. **PASS**

---

## 6. Defects Discovered & Remediated

1. **`768px` header link wrapping (`Header.tsx`):** `Company Story`, `Data Quality`, and `Fictional Dataset` wrapped to 2 lines at tablet width. Fixed by adding `whitespace-nowrap` and moving the desktop-nav breakpoint to `lg:flex` so `768px` cleanly uses the mobile menu drawer.
2. **Missing `aria-sort` on sortable headers (`FilingRegister.tsx`):** Added accurate `aria-sort` (`ascending` / `descending` / `none`) to all 4 sortable `<th>` headers (`ID`, `Type`, `Filing Date`, `FY`) so assistive technologies announce active sort direction.

---

## 7. Regression Checks

- `npm ci` — **PASS**
- `npm run typecheck` — **PASS**
- `npm run lint` — **PASS**
- `npm test` — **PASS** (`23 / 23`)
- `npm run build` — **PASS** (`775ms`)

---

## 8. Remaining Non-Blocking Limitations

- **AI conversation exports (`ai-chats/`):** Unedited conversation Markdown export(s) still require manual placement in `ai-chats/` before final hiring submission (see `ai-chats/README.md`).
- **Source-data unresolved items:** `S1239` unit-label discrepancy and `S1190`/`S1102` loan date contradiction cannot be resolved without original signed MCA documents.

---

## Overall Verdict

**CONDITIONAL PASS — only explicitly documented non-blocking limitations remain.**
