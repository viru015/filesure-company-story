# AI-Assisted Development Review — FileSure Company Story

**Date:** 28 December 2026  
**Project Directory:** `C:\Users\VIRU\filesure-company-story`  
**Repository:** https://github.com/viru015/filesure-company-story  
**Live Website:** https://viru015.github.io/filesure-company-story/  
**Review Branch:** `review/ai-assisted-project-review`

---

## 1. Plain-Language Story of the Company (From `data/filings.json`)

**Tarangini Packaging Private Limited** is a fictional company created for this assessment (*"This company and every figure are made up"*). Its 19 raw filing rows represent **18 unique filings** after removing one duplicate copy of `S1081`.

- **11 Jul 2016 (`S1001`):** Incorporated by **Meera Joshi** and **Arvind Rao** with `₹1.00 L` (`₹1,00,000`) starting capital.
- **FY 2016–17 (`S1014`, `S1015`):** First partial operating year. Revenue `₹18.40 L`, **net loss** `−₹3.10 L` (`−16.85%` margin). 2 shareholders.
- **FY 2017–18 (`S1042`, `S1043`):** Turned profitable. Revenue jumped to `₹96.40 L`, profit `₹4.10 L` (`4.25%` margin). 2 shareholders.
- **15 Feb 2019 (`S1077`):** Raised `₹45.00 L` by issuing `15,000` shares (`₹300/share` implied).
- **FY 2018–19 (`S1081` ×2):** Revenue `₹2.15 Cr`, profit `₹18.20 L` (`8.48%` margin). Appears twice with different date formats (`29/10/2019` and `2019-10-29`) — counted once.
- **30 Jun 2019 (`S1190`) vs 20 Jan 2020 (`S1102`):** **Contradiction:** A `₹1.20 Cr` loan from `Sample Bank` is marked **repaid** 204 days **before** the matching loan is marked **registered**.
- **FY 2019–20 (`S1129`):** Revenue dipped slightly to `₹1.98 Cr` (`−7.64%`), **net loss** `−₹22.60 L` (`−11.40%` margin). Filed late on `12 Jan 2021` (after the Dec 2020 board change).
- **2 Dec 2020 (`S1130`, `S1131`):** Arvind Rao resigned; **Farah Khan** joined the board.
- **FY 2020–21:** **Missing.** No accounts or annual return exist in the extract. Kept blank, never zero.
- **FY 2021–22 (`S1166` original, `S1171` Revised):** Revised filing selected (`₹4.13 Cr` revenue, `₹29.80 L` profit, `7.22%` margin). Original `S1166` (`₹4.03 Cr`, `₹31.50 L`) preserved in audit history.
- **FY 2022–23 (`S1204`, `S1205`):** Revenue `₹6.38 Cr`, profit `₹54.00 L` (`8.46%` margin). Unit switched to `crores`. Shareholders rose to **5** (up from 2 in FY 2017–18).
- **FY 2023–24 (`S1239`):** **Critical unresolved flag.** Filed as `8.91` **lakhs** (`₹8,91,000` revenue, `₹77,000` profit), right between `₹6.38 Cr` and `₹11.25 Cr`, while keeping an almost identical margin (`8.64%`). Kept strictly as filed — never silently rewritten.
- **FY 2024–25 (`S1266`):** Revenue `₹11.25 Cr`, profit `₹1.02 Cr` (`9.10%` margin). Clean 2-year growth vs FY 2022–23 is **`+76.3%`**.

---

## 2. Independent Verification & Concrete Issues Fixed in This Review

All financial calculations in `src/engine/` matched the independent raw-JSON audit with **zero arithmetic mismatches**. During this code review, three small hardcoded UI strings were found and fixed so the interface derives everything dynamically from any valid dataset:

1. **`FinancialHighlights.tsx`:** Replaced hardcoded `"From ₹18.4 L to ₹11.25 Cr"` lead-in text with values computed dynamically from `annualSeries` (first reported revenue → latest reported revenue).
2. **`CompanyOverviewSection.tsx`:** Replaced hardcoded `"FY 2024–25 Revenue"`, `"FY16–17"`, and `"FY24–25"` labels with dynamic values derived from `summary.latestYear` and `annualSeries`.
3. **`CompanyOverviewSection.tsx`:** Derived the two ambient status pills (`S1081 deduplicated` / `S1239 unit flag · unresolved`) directly from `anomalies` instead of hardcoding IDs.

No changes were made to `data/filings.json` or any financial engine calculation.

---

## 3. Anomaly Detection Review

All **15 anomaly records** accurately distinguish real errors from business events:
- **Critical Unresolved (2):** `S1239` suspected unit-label mismatch (FY 2023–24); `S1190`/`S1102` loan repayment preceding registration by 204 days. Neither can be resolved from the extract alone.
- **High Unresolved (1):** Missing FY 2020–21 filing period.
- **Resolved in Engine (5):** Duplicate `S1081`, revised FY 2021–22 (`S1171` vs `S1166`), mixed financial units, mixed date formats (`DD/MM/YYYY` vs ISO), and out-of-order raw filings.
- **Informational / Noted (7):** Net losses in FY 2016–17 and FY 2019–20, high revenue swings (not framed as fraud), and partial annual return coverage.

---

## 4. Independent Reviewer Assessment

- **What the project does well:** Deterministic strict TypeScript financial engine; transparent refusal to silently alter `S1239` or zero-fill FY 2020–21; crisp Sequence-inspired UI (`#FFFFFF` canvas, periwinkle dotted hero, `#F9FAFB` bento frames, Watchtower audit triage, dark `#0D0D0E` methodology band); strong automated test coverage (`23/23` tests); clean GitHub Pages CI/CD.
- **Trustworthiness of conclusions:** **High.** Every displayed number traces back to normalized INR values from `data/filings.json`, and every unresolved ambiguity explicitly states *what can and cannot be concluded*.
- **Visualization honesty:** Missing FY 2020–21 renders as an explicit gap (no bar), losses appear below the zero line in red, and `S1239` is visibly flagged rather than smoothed over.
- **What could be improved later:** Adding a dynamic JSON upload mode for testing arbitrary company extracts, and splitting the Recharts chunk via lazy loading to eliminate the Vite 500 kB chunk-size warning.
- **Limitations to disclose:** Static fictional extract (no backend/live MCA API); `S1239` and `S1190`/`S1102` require original signed documents to resolve.
- **Evaluation readiness:** **Ready for evaluation.**

---

## 5. Genuine AI Conversation Export

This session's genuine, unedited transcript (`transcript_full.jsonl`) has been exported to [`ai-chats/antigravity-session.md`](../ai-chats/antigravity-session.md) with user prompts, assistant responses, and tool-call summaries preserved verbatim in chronological order.
