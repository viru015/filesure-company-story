# 5-Minute Screen Recording Storyboard

Use this shot-by-shot guide alongside [VIDEO_NARRATION_SCRIPT.md](VIDEO_NARRATION_SCRIPT.md).  
Keep your **webcam bubble visible in the bottom-right corner** (small, round or rounded-square, not covering key charts or table numbers).

---

| Timestamp | Screen / URL | Exact Action to Perform | What Viewers Should Notice |
| :--- | :--- | :--- | :--- |
| **0:00 – 0:25** | Live site top (`#overview`) | Start at `y = 0`, gently hover over the top announcement bar and **Verified Snapshot** card. | Clean Sequence-inspired hero, fictional dataset notice, crisp headline. |
| **0:25 – 1:10** | Hero → Metadata strip | Slowly scroll down to show the 5-column metadata strip (`Incorporated`, `Starting Capital`, `Founding Directors`, `Current Board`, `Reporting Span`) and the 3-column **Financial Highlights** card (`₹11.25 Cr`, `₹1.02 Cr`, `+76.3%`). | Quick 1-minute comprehension of the company journey. |
| **1:10 – 1:40** | **Revenue & Net Profit** chart | Click **Profit / Loss Focus**, pause 2 seconds, then click **Revenue & Profit** back. Click **Data table** briefly, then hide it. | Negative losses in FY 2016–17 and FY 2019–20 clearly drop below zero; exact INR table is one click away. |
| **1:40 – 2:05** | **Inspect Financial Year** strip | Click **`2020-21`** (pause 2s), then **`2021-22`** (pause 2s), then **`2023-24`** (pause 2s). | Missing year is blank (*not zero*), revised `S1171` shows `skips missing FY`, and `S1239` shows `Unit Flag`. |
| **2:05 – 2:55** | **Audit Watchtower** (`#data-quality`) | Keep **Critical Unresolved (2)** expanded for `ANM-01` (`S1239`) and `ANM-02` (`S1190`/`S1102`). Click **Resolved (5)** briefly to show `S1081` deduplication and `S1171` revision. | Four-tier triage, *Can conclude / Cannot conclude* framing, no invented explanations. |
| **2:55 – 3:15** | **The Company Story** (`#story`) | Scroll through the chronology, then click **Flags & gaps**. | Clear separation of filing date vs financial year; missing FY 2020–21 gap card. |
| **3:15 – 3:35** | **Filing Explorer** (`#filings`) | Type `S1190` in search, clear it, uncheck **Show duplicate rows** (`19 → 18`) and re-check it (`18 → 19`), then expand the raw detail arrow on **`S1239`**. | Every raw row preserved, duplicate `S1081` toggle, exact INR proof inside row details. |
| **3:35 – 3:55** | **Methodology** dark band (`#methodology`) | Pause smoothly on the dark `#0D0D0E` **Built for transparent verification** section and the 3 remaining unresolved items box. | Deterministic TypeScript pipeline, zero LLM runtime calls. |
| **3:55 – 4:20** | GitHub repo (`github.com/viru015/filesure-company-story`) | Switch tab to the public GitHub repo. Briefly open `src/engine/` and `ai-chats/antigravity-session.md` (scroll a few lines—don't try to read the whole file). | Clean folder separation, genuine unedited AI conversation export, passing GitHub Actions badge/runs. |
| **4:20 – 4:50** | Back to live site top (`#overview`) | Return to the live site top hero and wave/conclude cleanly. | Strong bookend visual, calm closing. |

---

## Pre-Open Browser Tabs (Left to Right)
1. **Tab 1:** `https://viru015.github.io/filesure-company-story/` (zoom `100%`, bookmarks bar hidden, `1280×800` or `1440×900` window)
2. **Tab 2:** `https://github.com/viru015/filesure-company-story`
3. **Tab 3 (optional):** `https://github.com/viru015/filesure-company-story/blob/main/ai-chats/antigravity-session.md`
