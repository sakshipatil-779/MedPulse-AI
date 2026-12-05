# 🏥 MedPulse AI

## Predictive Medicine Supply Intelligence & Inter-Facility Stock Redistribution Platform

**MedPulse AI** prevents essential medicine shortages and avoidable expiry wastage across regional healthcare networks by turning siloed inventory, consumption trends, and expiration data into predictive stockout dates, expiry risk alerts, constraint-checked transfer proposals for authorized personnel, net-of-transfer procurement plans, and explainable AI decision intelligence.

---

## 1. Chosen Vertical

### Selected Problem Domain
Healthcare Supply-Chain & Hospital Pharmacy Operations across multi-facility regional care networks.

### Problem Being Addressed
Hospitals frequently experience sudden shortages of critical medicines while neighboring clinics hold unused or soon-to-expire stock of the exact same drug. Without cross-facility visibility, trend-aware burn forecasting, expiry-capped matching, or transport constraint checks, pharmacies react too late with emergency spot orders while surplus batches expire on shelves.

### Target Users & Stakeholders
* **Hospital Pharmacists & Inventory Managers:** Monitor cross-facility stock matrices, predicted stockout dates, FEFO shelf risk, and batch wastage exposure.
* **Regional Supply-Chain Coordinators:** Configure transit limits, cold-chain fleet availability, and authorize inter-facility transfer proposals with an audit trail.
* **Procurement Officers:** Calculate supplier Reorder Points using trend-adjusted demand net of incoming transfers to prevent over-ordering.
* **Medical Directors:** Review explainable AI root-cause briefings detailing why shortages happen, which facilities are affected, and which actions eliminate risk.

### Why the Solution Is Relevant
Conventional ERP spreadsheets track static stock counts inside single facilities and react only after stockouts occur. MedPulse AI unifies predictive burn modeling, expiry-capped redistribution matching, and explainable AI reasoning into one proactive workflow.

---

## 2. Approach and Logic

### Overall Implementation Approach
MedPulse AI pairs a React 19 + TypeScript + Vite frontend with a zero-trust Express 5 backend gateway (`server.ts` + `server/`). Pure deterministic supply engines in `src/lib/compute/` recalculate forecasts immediately on telemetry or constraint edits, while server-side Gemini AI briefings run behind strict input guards and an in-memory SHA-256 LRU cache with instant heuristic fallback.

### Architecture Decisions & Trade-offs
* **Zero-Trust Express 5 Gateway (`server/`):** Keeps `GEMINI_API_KEY` exclusively server-side, restricts CORS origins, validates languages/ranges strictly, and isolates user prompts inside `<operator_query>` tags.
* **AST Modularity (<= 25-line Functions, <= 143-line Modules):** Every component, hook, compute helper, and route handler is strictly modularized (`0` functions > 25 lines).
* **In-Memory SHA-256 LRU Cache (`server/cache.ts`):** Caches up to 100 validated supply snapshots so repeat briefing requests resolve in `<10 ms`.
* **Native SVG Visualizations (`NetworkFlowSvg.tsx`, `Sparkline.tsx`, `ExpiryIntelligencePanel.tsx`):** Avoids Chart.js/Recharts bloat while pairing every SVG with a `.sr-only` text twin.

### Core Algorithms & Workflows
* **Predictive Stockout Runway (`stockoutEngine.ts`):** Computes clamped trend acceleration (`0.75x–1.50x`), `effectiveDailyBurn`, `daysUntilStockout`, exact `predictedStockoutDate`, and `forecastConfidence`.
* **Expiry Wastage Projection (`expiryEngine.ts`):** Computes `projectedWastageUnits = max(0, stockUnits - floor(dailyConsumption * daysUntilExpiry))` and assigns `PRIORITY_TRANSFER`, `FEFO_ROTATION`, or `MONITOR`.
* **Smart Resource Redistribution (`redistributionEngine.ts`):** Matches expiring/surplus donors to deficits while retaining donor `14-day` safety buffers, capping transferred units by recipient consumption before donor expiry, and enforcing configurable distance, transit-hour, and cold-chain fleet constraints.
* **Trend-Adjusted Procurement (`procurementEngine.ts`):** Computes 30-day expected demand, supplier `Reorder Point`, and order-by windows net of active transfers.

### Technology Choices
* **Frontend:** React 19, TypeScript (strict), Vite 6, Tailwind CSS v4
* **Backend:** Node.js, Express 5, `tsx`, Helmet, CORS, `express-rate-limit`
* **Artificial Intelligence:** Google Gemini (`@google/generative-ai`) + deterministic synthesis fallback
* **Testing & Linting:** Vitest, JSDOM, `@testing-library/react`, Oxlint (`oxlint`)

---

## 3. How the Solution Works

### Main Application Features
* **Predictive Stockout Intelligence & 3×3 Matrix:** Displays the Section 4 Facility A/B/C × Medicine X/Y/Z matrix, flagging Facility A's Medicine X (`5u` at `1.25/day`) at `4.0` days (`predictedStockoutDate`) alongside 7-day trend sparklines and a live telemetry editor.
* **Medicine Expiry Intelligence:** Visualizes consumed vs. at-risk units (Facility B holding `100u` of Medicine X expiring in `18d` -> `64u` wastage risk) and priority FEFO actions.
* **Smart Resource Redistribution:** Lets authorized personnel configure max transit distance/hours and cold-chain fleet availability, approve transfer proposals, and record a timestamped dispatch audit log.
* **Intelligent Procurement Planning:** Computes 30-day expected demand, Reorder Points, lead times, and purchase orders net of approved/pending transfers.
* **AI Decision Intelligence:** Immediately displays root-cause explanations, affected facilities, and action plans with optional Gemini deep Q&A in English, Arabic (RTL), Spanish, French, or Hindi.

### End-to-End Data Flow

```text
[Facility Inventory & Transport Constraints (React 19 + localStorage)]
                                 │
                                 ▼
[Pure Compute Engines (Stockout, Expiry, Redistribution, ROP, Synthesis)]
                                 │
                                 ▼
[Express 5 Gateway (/api/supply-insights + Strict Guards + Helmet CSP)]
                                 │
                 ┌───────────────┴───────────────┐
                 ▼                               ▼
       [SHA-256 LRU Cache]          [Gemini AI / Heuristic Fallback]
```

### Setup, Local Run & Render Deployment

```bash
# Install dependencies
npm install

# Start Express 5 backend (http://localhost:3001)
npm run server:dev

# Start Vite frontend (http://localhost:5173)
npm run dev

# Verification checks
npm run lint
npm run build
npm run test:run
```

Render deployment is pre-configured via `render.yaml` (`buildCommand: npm install && npm run build`, `startCommand: npm start`, `healthCheckPath: /api/health`).

---

## 4. Assumptions Made

### Explicit Assumptions
* Baseline inventory records implement the 3-facility, 3-medicine realistic scenario (`Facility A`, `Facility B`, `Facility C` and `Medicine X`, `Medicine Y`, `Medicine Z`).
* Donor facilities retain a `14-day` safety buffer before exporting surplus stock, and default transport limits assume `<= 150 km` / `<= 6 hours` at `45 km/h` average speed plus `0.5h` dispatch handling (configurable in UI).

### Constraints & Known Limitations
* No physical pharmacy ERP or live IoT sensors are connected; telemetry and transfer authorizations run on simulated digital records persisted in browser `localStorage`.
* When `GEMINI_API_KEY` is absent or rate-limited, `/api/supply-insights` serves deterministic heuristic briefings rather than live LLM text.

---

## 5. Security & Defensive Architecture
* Server-side AI execution only (`GEMINI_API_KEY` never exposed to Vite client bundles).
* Helmet CSP (`frame-ancestors 'none'`), `medpulse`-scoped dynamic CORS, `15kb` JSON payload cap, `30 req/min` rate limiting, and `X-Powered-By` disabled.
* Strict runtime validation (HTTP `400` on invalid language, out-of-range metrics, or malformed JSON), dynamic ASCII control-char stripping, `<operator_query>` prompt delimiters, CWE-209 generic 500 handler, and per-user `firestore.rules`.

---

## 6. Accessibility (WCAG 2.2 AA)
* Semantic landmarks (`<header>`, `<nav role="tablist">`, `<main aria-labelledby>`, `<section>`, `<footer>`), skip-to-content link, and `@media (prefers-reduced-motion: reduce)`.
* Minimum `44px` interactive touch targets (`min-h-[44px]`), table `<caption class="sr-only">` + `scope="col"`, and `.sr-only` structured text twins paired with every SVG.
* Automatic root `dir="rtl"` + `lang="ar"` + `.font-arabic` layout switching for Arabic.

---

## 7. Testing Results

| Test Suite | Purpose | Tests | Status |
|---|---|---|---|
| `src/test/stockout.test.ts` | Pure compute (stockout date/confidence, expiry, ROP, decision synthesis) | 7 | ✅ Passing |
| `src/test/redistribution.test.ts` | Transport & expiry-capped redistribution constraints + hook state | 4 | ✅ Passing |
| `src/test/rendering.test.tsx` | Landmarks, 3×3 matrix, `.sr-only` twins, 44px targets & root RTL | 4 | ✅ Passing |
| `src/test/dom.test.tsx` | Authorized transfer sign-off log, stock edits, tabs & AI briefing | 4 | ✅ Passing |
| `src/test/api.test.ts` | Express 5 `/api/health`, CSP, SHA-256 cache hit, HTTP 400 validation | 4 | ✅ Passing |
| **TOTAL** | **Full Verification Suite** | **23 / 23** | **✅ 100% Passing** |

---

## 8. Project Structure

```text
src/
├── components/         # Memoized UI panels (Dashboard, Expiry, Redistribution, Procurement, Intelligence)
├── config/             # Client-safe Firebase config
├── context/            # AppContext provider, types & persistence state helpers
├── hooks/              # useSupplyIntelligence & useAiBriefing
├── lib/
│   ├── compute/        # Pure deterministic compute engines (all functions <= 25 lines)
│   └── constants/      # 3-facility network, medicines, presets & multilingual copy
├── services/           # localStorage safeParse + schema validation & API client
├── test/               # 5 domain-split Vitest suites
└── types/              # Strict TypeScript definitions (zero `any`)
server/                 # Express 5 cache, validators, middleware, routes & AI service
server.ts               # Hardened gateway entry point (32 lines)
render.yaml             # Render deployment Blueprint
docs/                   # PLAN.md, DECISIONS.md, CODE_QUALITY_REPORT.md
```
