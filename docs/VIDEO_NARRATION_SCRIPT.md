# 5-Minute Demonstration Video — Narration Script

**Target Duration:** ~4:50 (stays safely under 5:00)  
**Tone:** Natural, conversational, honest — like a student walking through work they actually built.  
**Live Website:** https://viru015.github.io/filesure-company-story/  
**Repository:** https://github.com/viru015/filesure-company-story  

> **Speaking pace tip:** Aim for ~130–145 words per minute. Pause briefly after clicking interactive tabs or opening dropdowns so the viewer can see the UI update.

---

## [0:00 – 0:25] Intro & The Problem

> "Hi, I'm Viru, and this is my submission for the FileSure Company Story Challenge.
>
> The goal was to take a fictional Indian company's raw MCA-style filings—19 JSON records for **Tarangini Packaging Private Limited**—and turn them into a story that a business owner, CA, or lawyer can understand in about a minute.
>
> As the dataset states, this company and every figure in it are made up, so I made that clear right at the top in the announcement bar and inside the snapshot card."

---

## [0:25 – 1:10] The Company Story in 45 Seconds

> "Before touching any code, I inspected the raw `filings.json` file carefully.
>
> The company started on 11 July 2016 with ₹1 lakh capital and two directors—Meera Joshi and Arvind Rao. It had a startup loss in FY 2016–17, turned profitable the next year, raised ₹45 lakh by issuing 15,000 shares in February 2019, and grew steadily to ₹11.25 crore revenue and ₹1.02 crore profit in FY 2024–25—a 9.10% margin.
>
> In between, there was a board change in December 2020 when Arvind Rao left and Farah Khan joined, and shareholders grew from 2 in FY 2017–18 to 5 in FY 2022–23."

---

## [1:10 – 2:05] Financials, Interactive Chart & FY Inspector

> "In the Financial Performance section, every number is normalized internally to exact INR before doing any math, because the raw filings mix **rupees**, **lakhs**, and **crores**.
>
> In the Revenue and Net Profit chart, I made sure two things stay completely honest:
> First, I added a **Profit / Loss Focus** toggle so the net losses in FY 2016–17 and FY 2019–20 clearly drop below zero instead of getting hidden next to huge revenue bars.
>
> Second, using the **Inspect Financial Year** strip right underneath—if I click **2020-21**, it shows *Missing* with no filing on record, never zero. If I click **2021-22**, it shows the **revised filing S1171** (`₹4.13 Cr`) while keeping the original `S1166` preserved for audit. And if I click **2023-24**, it flags `S1239`."

---

## [2:05 – 2:55] Audit Watchtower & Key Anomalies

> "That brings me to the Data Quality section, which is probably the most important part for a CA or lawyer. I split all 15 findings into four clear tiers: Critical Unresolved, High Unresolved, Resolved, and Informational.
>
> Two critical issues cannot be resolved from this extract alone:
> 1. **`S1239` (FY 2023–24):** It's filed as `8.91` **lakhs**—just `₹8.91 lakh`—right between `₹6.38 crore` and `₹11.25 crore`, even though the profit margin stays almost identical at `8.64%`. That looks strongly like a lakhs-versus-crores unit-label mistake, but instead of silently guessing and rewriting the data, I kept it strictly as filed, flagged it loudly, and added a clean 2-year reference growth number (`+76.3%` from FY 2022–23 to FY 2024–25).
> 2. **Loan chronology (`S1190` vs `S1102`):** A `₹1.20 crore` loan from Sample Bank is marked repaid on 30 June 2019—204 days **before** the matching loan is marked registered on 20 January 2020. I flagged it without inventing a story for why it happened.
>
> Meanwhile, resolved items like the duplicate **`S1081`** filing—where one row used `29/10/2019` and the other used `2019-10-29`—are counted once in all calculations, while both raw rows remain visible in the Filing Explorer."

---

## [2:55 – 3:35] Chronological Timeline & Filing Explorer

> "The **Timeline** orders every event strictly by normalized filing date and keeps filing date separate from financial year—which matters because FY 2019–20 accounts (`S1129`) were filed late in January 2021, after the December 2020 board change. You can also filter down to just **Flags & gaps**.
>
> And in the **Filing Explorer**, you can search—for example `S1190`—filter by type, sort columns with proper `aria-sort` support, toggle duplicate rows on or off to see the count move between 19 and 18, and expand any row to verify the raw date string, source unit, and exact INR numbers."

---

## [3:35 – 4:15] Architecture & Honest AI-Assisted Development

> "Under the hood, it's a lightweight React, TypeScript, Vite, and Tailwind CSS app using Recharts and Vitest—no backend, no database, and no LLM API calls at runtime. All parsing, unit normalization, deduplication, and anomaly detection live deterministically inside `src/engine/`, completely separate from the UI components, with 23 automated unit and integration tests passing in CI before deploying to GitHub Pages.
>
> I also preserved the actual unedited conversation in `ai-chats/antigravity-session.md`. One real mistake that happened during development: when I asked for a Sequence-inspired redesign, the AI initially relied only on web-search summaries and built a warm beige theme instead of checking `sequencehq.com` directly. I caught that, asked it to actually open the live site in the browser, and then rebuilt the UI to match its crisp white canvas, periwinkle particle hero, bento frames, and dark methodology band.
>
> During our final code review, we also caught and fixed hardcoded FY labels in the hero and highlights, wrapped header links at 768px, and missing `aria-sort` attributes on the table."

---

## [4:15 – 4:50] Limitations & Closing

> "To be transparent about limitations: this uses a static fictional extract rather than a live MCA API; `S1239` and the `S1190`/`S1102` loan dates remain unresolved without original signed documents; and the Vite bundle currently emits a non-blocking chunk-size warning above 500 kB that could be code-split later.
>
> Overall, anyone can open the live link, read the company's story in a minute, inspect every anomaly honestly, and trace every single figure back to the unchanged source JSON. Thanks for watching!"
