# AI Conversation Evidence

This directory preserves the genuine, unedited AI-assisted development transcript for **FileSure | Company Story** (*Tarangini Packaging Private Limited*).

> **Important Distinction:** **Antigravity** does **not** provide a built-in feature to publish conversations via an official public shareable URL. The Markdown export and GitHub Pages viewer listed below provide **public, unauthenticated access to the genuine exported transcript**, but they are **not** an official platform-issued share URL.

---

## AI Tools Used

- **Google Antigravity** (coding agent used for inspection, architecture, implementation, debugging, automated testing, live browser checks, and documentation).
- No ChatGPT or external chat-share URLs are claimed or fabricated for this repository.

---

## Why an Official Shareable Antigravity URL Is Unavailable

Antigravity stores conversation logs locally under the host runtime directory (`.system_generated/logs/transcript_full.jsonl`). There is currently no built-in "Share public link" button or official hosted conversation URL for Antigravity sessions, and unofficial third-party methods that expose private local session data or credentials were intentionally avoided.

---

## Evidence Index

| Resource | Public URL (No Login Required) | Purpose |
| :--- | :--- | :--- |
| **Readable Chat Viewer (GitHub Pages)** | https://viru015.github.io/filesure-company-story/chat/ | Searchable browser view of the exact exported transcript |
| **Raw Markdown Transcript (GitHub Pages)** | https://viru015.github.io/filesure-company-story/chat/antigravity-session.md | Byte-for-byte identical raw export served on Pages |
| **Repository Transcript File** | https://github.com/viru015/filesure-company-story/blob/main/ai-chats/antigravity-session.md | Direct GitHub view of the committed source export |
| **Live Deployed Application** | https://viru015.github.io/filesure-company-story/ | Running FileSure | Company Story web application |
| **Architecture & Design System** | https://github.com/viru015/filesure-company-story/blob/main/docs/ARCHITECTURE.md | Engine pipeline, tokens, and component overview |
| **Anomaly Investigation Report** | https://github.com/viru015/filesure-company-story/blob/main/docs/ANOMALY_REPORT.md | Complete audit of all 15 findings |
| **Final Acceptance Audit** | https://github.com/viru015/filesure-company-story/blob/main/docs/FINAL_ACCEPTANCE_AUDIT.md | Independent raw-JSON, UI, responsive, and a11y audit |
| **AI Development Review** | https://github.com/viru015/filesure-company-story/blob/main/docs/AI_DEVELOPMENT_REVIEW.md | Plain-language review & real AI corrections |

---

## Export Method, Integrity & Redactions

- **Source file:** Host-generated `transcript_full.jsonl` for the actual Antigravity session.
- **Transformation applied:** Converted chronologically into Markdown with no rewriting, backdating, summarization, or fabricated turns.
  - **Preserved verbatim:** All **5** user prompts, **16** assistant responses, and **54** tool-call summary groups (`77,768` bytes, `2026-12-28T11:55:42Z` onward through the review milestone).
  - **Omitted for format/size:** Internal model reasoning tokens (`thinking`) and raw binary screenshot blobs.
  - **Security redaction rule:** Automated regex screening for GitHub tokens (`gho_`, `ghp_`, etc.) and API keys (`sk-`). Verification confirmed **0** leaked tokens and **0** redactions were needed.
- **Byte-for-byte match:** `ai-chats/antigravity-session.md` and `public/chat/antigravity-session.md` share identical SHA-256 checksum:
  `A4986AE532EFCD9A94D9ECE0B0E584FF1B2117C1937749EDEA2DD7F90ED4528F`

---

## How Reviewers Can Inspect the Conversation

1. Open the **Readable Chat Viewer** at https://viru015.github.io/filesure-company-story/chat/ (supports keyword search, toggling tool-call logs, and downloading the raw `.md` file).
2. Or inspect [`antigravity-session.md`](antigravity-session.md) directly on GitHub—no authentication required.

---

## Note on Submission Requirements

If the FileSure submission form specifically requires a **hosted shareable URL** and does not accept raw Markdown files, the most honest acceptable alternative is to submit the **public GitHub Pages viewer URL** (`https://viru015.github.io/filesure-company-story/chat/`) alongside the **GitHub blob URL** (`https://github.com/viru015/filesure-company-story/blob/main/ai-chats/antigravity-session.md`), explicitly noting that Antigravity does not offer native public share links.
