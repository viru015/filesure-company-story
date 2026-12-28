# Anomaly Investigation Report

Independent audit of all **19 raw records** (**18 unique filing IDs**) in `data/filings.json` for **Tarangini Packaging Private Limited**.

## Summary of Findings

| Severity | Category | Classification | Status | Filing(s) | Finding |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Critical** | Unit & Scale | Data Error | Unresolved | `S1239` | Suspected `lakhs` vs `crores` unit-label mismatch in FY 2023–24 (100× factor) |
| **Critical** | Chronology | Data Error | Unresolved | `S1190`, `S1102` | Loan repaid (`2019-06-30`) 204 days **before** loan registered (`2020-01-20`) |
| **High** | Data Integrity | Data Error | Resolved | `S1081` | Exact duplicate FY 2018–19 Accounts filing (one copy dated `29/10/2019`, one `2019-10-29`) |
| **High** | Missing Period | Data Quality | Unresolved | — | Missing FY 2020–21 (no Accounts, no Annual return) |
| **Medium** | Revision & Restatement | Data Quality | Resolved | `S1166`, `S1171` | Revised FY 2021–22 Accounts (`S1171` supersedes `S1166`; +₹10 L rev, −₹1.7 L profit) |
| **Medium** | Unit & Scale | Data Quality | Resolved | All Accounts | Mixed units (`rupees`, `lakhs`, `crores`) normalized to INR internally |
| **Medium** | Chronology | Data Quality | Resolved | `S1129`, `S1130`, `S1131` | Filings out of chronological date order in raw array; `S1129` filed Jan 2021 |
| **Medium** | Financial Performance | Business Event | Noted | `S1014` | Net loss in FY 2016–17 (−₹3.10 L, initial partial year) |
| **Medium** | Financial Performance | Business Event | Noted | `S1129` | Net loss in FY 2019–20 (−₹22.60 L, −11.40% margin) |
| **Info** | Data Integrity | Data Quality | Resolved | `S1081` | Mixed date formats (`DD/MM/YYYY` vs ISO `YYYY-MM-DD`) |
| **Info** | Financial Performance | Business Event | Noted | `S1042`, `S1081`, `S1171`, `S1204` | Large YoY/multi-year revenue increases (distinct from misconduct) |
| **Info** | Data Integrity | Data Quality | Noted | `S1015`, `S1043`, `S1205` | Partial Annual return coverage (shareholders jump from 2 to 5) |

## Deep Dive: Suspected Unit-Label Error (`S1239`, FY 2023–24)

- **As filed:** `unit: "lakhs"`, `revenue: 8.91` (`₹8,91,000`), `profit: 0.77` (`₹77,000`), margin `8.64%`.
- **Surrounding context:**
  - FY 2022–23 (`S1204`, `crores`): Revenue `₹6.38 Cr`, Profit `₹54.00 L`, margin `8.46%`.
  - FY 2024–25 (`S1266`, `lakhs`): Revenue `₹11.25 Cr`, Profit `₹1.02 Cr`, margin `9.10%`.
- **Why this matters:** Treating `S1239` uncritically shows a **−98.6%** collapse followed by a **+12,521.8%** rebound, even though the profit margin stayed virtually flat at **8.64%**.
- **Engineering decision:** We **did not** silently change the unit from `lakhs` to `crores`. We report `₹8.91 L` as filed, flag it as **Critical / Unresolved**, and surface a transparent 2-year reference growth figure (FY 2022–23 → FY 2024–25: **+76.3%**).
