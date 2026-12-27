# Sahayata Path

**From uncertainty to clear next steps.**

A multilingual (`বাংলা`, `हिन्दी`, `English`), AI-assisted citizen welfare guidance platform built by **Team_IdeoVant** (Ronak Bairagi, Tania Mondal, Anganna Mondal, Anushka Prasad, Debrup Panigrahi) for the **ESD Design Thinking** course at **Techno India University** (TalentFarm / IdeaLabs).

> **Important Disclaimer:** Sahayata Path is an independent guidance prototype. It is **not** a government portal and does **not** approve applications or determine final eligibility. All scheme information must be confirmed through the relevant official authority.

---

## Why Sahayata Path Exists

Generic scheme directories stop at *discovery*. Fieldwork in urban Kolkata (3 anonymous, permission-based interviews; Participant A primary persona, Participants B and C supporting evidence) showed that uncertainty often surfaces **after** scheme discovery — during eligibility verification, document matching (name spellings, ration card categories, Aadhaar–bank seeding), finding the right office, and following up after submission.

Sahayata Path digitises **Concept C: Step-by-Step Welfare Action Checklist** (ranked #1 in Team_IdeoVant's evaluation: **25/30** in Submission 4 and **4.45/5** weighted D-F-V score), while preserving **printable paper access** and **Community Helper Mode**.

---

## Features

- **Multilingual UI (`বাংলা`, `हिन्दी`, `English`)** with `Noto Sans Bengali`, `Noto Sans Devanagari`, `Inter`, Simple Language Mode, and explicit explanatory-translation labels.
- **Curated Scheme Discovery** with search autocomplete, category/jurisdiction/beneficiary filters, sort, official source URLs, last-verified dates, and transparent **`DEMO DATA`** badge.
- **Guided Deterministic Fit Check** — conditional step-by-step Q&A with `"I don't know"` and `"Prefer not to answer"`. Output is strictly restricted to:
  - `MAY FIT`
  - `CHECK ONE MORE CONDITION`
  - `NOT ENOUGH INFORMATION`
  (Never claims approval or guaranteed eligibility; never uses Gemini to invent rules.)
- **Document Preparation & Match Checklist** — 5 statuses (`Ready`, `Needs checking`, `Not available`, `Not applicable`, `I am unsure`), name-spelling / category / bank-seeding checks, zero ID uploads.
- **Verified Office & Helpline Finder** — official portals and verified toll-free helplines (`1800-345-5384`, `1800-345-5505 / 1967`, `033-2214-0080`), explicit `"Office details need confirmation from an official source."` markers for local counters, and `"Questions to ask at the office"`.
- **Application Preparation & Personal Follow-up Tracker** — 8 manual local states, receipt/SMS retention reminders, private notes with sensitive-number warning (explicitly NOT live government status).
- **1-Page Printable Checklist + Blank Template** — print-optimised CSS readable in both black & white and colour.
- **Community Helper Mode** — larger text and assisted-use reminders for volunteers, neighbours, and cyber-shop operators.
- **Sahayata Assistant (Backend Gemini + Grounded Fallback)** — official `@google/genai` SDK with Zod-validated function calling (`searchSchemes`, `getSchemeDetails`, `getSchemeDocuments`, `checkSchemeConditions`, `getVerifiedOffice`, `getOfficialApplicationLink`, `getFollowUpInstructions`), source citations, official notice summariser, copy, read-aloud, and `"Add to action checklist"`.
- **Optional Voice Access** — browser Web Speech API (`bn-IN`, `hi-IN`, `en-IN`) with explicit start/stop and review-before-submit.
- **Subtle Animated Civic Background** — GPU-accelerated floating document outlines, checklists, connecting lines, and multilingual accents with `prefers-reduced-motion` static fallback.

---

## Architecture Diagram

```mermaid
flowchart LR
  subgraph Client["React + TypeScript + Vite Frontend"]
    UI["Pages & Multilingual UI (BN / HI / EN)"]
    BG["AnimatedCivicBackground + Print CSS"]
    LS["localStorage (Non-sensitive progress)"]
    FE_ENG["Deterministic Fit Engine"]
  end

  subgraph Server["Node.js + Express + TypeScript Backend"]
    API["/api REST Router + Zod Validation + Rate Limit"]
    PROV["SchemeProvider Interface"]
    DEMO["DemoSchemeProvider (Curated WB/Central)"]
    MYS["MySchemeApiSetuProvider (Adapter)"]
    GEM["Sahayata Assistant (@google/genai)"]
    BE_ENG["Deterministic Fit Engine"]
  end

  UI --> API
  UI <--> LS
  UI --> FE_ENG
  API --> BE_ENG
  API --> PROV
  PROV --> DEMO
  PROV -. "When credentials configured" .-> MYS
  API --> GEM
  GEM -- "Validated Function Calls" --> PROV
```

## User Journey Diagram (6 Stages)

```mermaid
flowchart LR
  S1["1. Identify\n(Schemes / Voice note)"] --> S2["2. Fit Check\n(May fit / Check 1 more)"]
  S2 --> S3["3. Documents\n(Spelling / Category / DBT)"]
  S3 --> S4["4. Place\n(Verified portal & questions)"]
  S4 --> S5["5. Apply\n(Official channel + receipt)"]
  S5 --> S6["6. Follow up\n(Personal tracker + route)"]
```

## Data Flow & Privacy Boundary

```mermaid
flowchart TD
  U["Citizen / Helper"] -->|"Non-sensitive answers only\n(No Aadhaar / Bank / OTP / Photos)"| APP["Sahayata Path App"]
  APP -->|"Checked against curated rules"| DET["Deterministic Fit Engine"]
  APP -->|"Natural-language question"| BACK["Backend API"]
  BACK -->|"Redacts 12-digit ID patterns"| LLM["Gemini API (Optional)"]
  LLM -->|"Function calls validated via Zod"| DATA["Verified Scheme & Office Records"]
  DATA -->|"Cited reply + official URL + date"| U
```

---

## Quick Start (Local Development)

### Prerequisites
- Node.js 20+ (verified on Node `v24.19.0`)

### Install & Run
```bash
npm install
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3001/api/health`

*(On Windows PowerShell with script execution restricted, use `npm.cmd` instead of `npm`.)*

### Run Tests, Typecheck & Build
```bash
npm run typecheck
npm test
npm run build
npm start
```

---

## Environment Configuration (`.env`)

Copy `.env.example` to `.env` (already listed in `.gitignore`):

| Variable | Purpose | Fallback if blank |
|---|---|---|
| `GEMINI_API_KEY` | Enables live `@google/genai` Sahayata Assistant (server-side only) | Local grounded responder strictly using curated records |
| `GEMINI_MODEL` | Gemini model name (default: `gemini-2.5-flash`) | `gemini-2.5-flash` |
| `MYSCHEME_CLIENT_ID` / `MYSCHEME_API_KEY` / `MYSCHEME_API_BASE_URL` | Optional future myScheme / API Setu integration | `DemoSchemeProvider` with `DEMO DATA` badge |
| `GOOGLE_MAPS_API_KEY` | Optional future Google Maps Platform embed | Verified official contact cards (no map embed) |

**Security note:** Never place real keys in `.env.example`, frontend code, or Git commits. All external API calls execute strictly on the backend.

---

## Unified Vercel Deployment (Single Project)

Sahayata Path deploys as **one unified Vercel project** (one domain, same-origin `/api/*`):

- **Frontend:** Vite React SPA built to `dist/`
- **Backend:** Express API exposed via a single Vercel Node.js Serverless Function at `api/index.ts` (wrapping the stateless app in `server/app.ts`)
- **Routing:** `vercel.json` routes `/api` and `/api/(.*)` to `/api/index` **before** falling back `/(.*)` to `/index.html`

### Required Vercel Project Settings
1. **Repository:** `https://github.com/RonakBairagi/SAHAYATA_PATH.git`
2. **Production Branch:** `main`
3. **Root Directory:** `New folder (22)` *(critical — the GitHub repo root currently also contains an unrelated folder `New folder (19)`)*
4. **Framework Preset:** `Vite` *(auto-applied from `vercel.json`)*
5. **Build Command:** `npm run build` *(configured in `vercel.json`)*
6. **Output Directory:** `dist` *(configured in `vercel.json`)*
7. **Environment Variables** (*Settings → Environment Variables* — optional, app falls back cleanly if unset):
   - `GEMINI_API_KEY` — enables live `@google/genai` Sahayata Assistant (server-side only)
   - `GEMINI_MODEL` — optional (defaults to `gemini-2.5-flash`)
   - `MYSCHEME_CLIENT_ID`, `MYSCHEME_API_KEY`, `MYSCHEME_API_BASE_URL` — optional future myScheme / API Setu adapter
   - `GOOGLE_MAPS_API_KEY` — optional future Google Maps embed flag

### API Routes Overview
| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Service health & active integration mode (`demo` vs live flags) |
| `GET` | `/api/schemes` | Search & filter curated schemes (`q`, `category`, `state`, `beneficiary`, `jurisdiction`, `sort`) |
| `GET` | `/api/schemes/:id` | Single scheme details + linked office contacts |
| `POST` | `/api/schemes/:id/fit-check` | Deterministic fit-check evaluation (`MAY_FIT`, `CHECK_ONE_MORE_CONDITION`, `NOT_ENOUGH_INFORMATION`) |
| `GET` | `/api/offices` | Verified official portals/helplines & local-confirmation flags |
| `POST` | `/api/assistant/chat` | Grounded Q&A (`@google/genai` with Zod-validated tools or local fallback) |
| `POST` | `/api/assistant/summarize` | Plain-language summary of user-supplied official notice text |

### Serverless Architecture Notes
- Frontend calls **relative same-origin paths** (`/api/*`) — zero hardcoded backend domains in production.
- No local filesystem writes or persistent database required; non-sensitive checklist progress stays in browser `localStorage`.
- Assistant rate-limiting (`requestCounts`) is **best-effort per warm function instance** and intentionally stateless across cold starts.

---

## Live vs Demo Mode Integrations

- **Live / Deterministic:** Guided Fit-Check Engine, Document Match Checklist, 1-Page Printable Checklist, Blank Template, Personal Follow-up Tracker, Voice Access (browser-dependent), Multilingual UI.
- **Curated Demo Data (Official Portal References, checked 27 Dec 2026):** Lakshmir Bhandar, Swasthya Sathi, Khadya Sathi, Old Age Pension (Jai Bangla / Samarth WB), Kanyashree Prakalpa, and e-Shram.
- **Optional External APIs (Fallback Active by Default):** Gemini API (`@google/genai`), myScheme / API Setu adapter, Google Maps Platform.

---

## Research Integrity & Limitations

- Findings derive from 3 anonymous permission-based interviews in limited Kolkata settings — **not** statistically representative.
- Quotations in the source PDFs carry `[confirm: original or translated]` and are not presented as verified verbatim quotes.
- Concept scores (`25/30`, `4.45/5`) are preliminary team judgements, not measured user outcomes.
- Bengali and Hindi translations are labelled explanatory; confirm exact legal wording on the linked official portal.
- This prototype has not yet undergone field validation with real households or partner organisations.

---

## License / Academic Use

Developed for academic evaluation in **ESD Design Thinking** at **Techno India University** by **Team_IdeoVant**.
