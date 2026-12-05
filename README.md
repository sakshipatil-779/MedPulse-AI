# 🏥 MedPulse AI

## Predictive Medicine Supply Intelligence & Inter-Facility Stock Redistribution Platform

**MedPulse AI** prevents essential medicine shortages and avoidable expiry wastage across regional healthcare networks by turning siloed inventory, consumption trends, and expiration data into predictive forecasts, constraint-checked stock transfer proposals, net-of-transfer procurement plans, and explainable AI decision briefings.

---

## 1. Chosen Vertical

### Selected Problem Domain
Healthcare Supply-Chain & Hospital Pharmacy Operations across multi-facility regional care networks.

### Problem Being Addressed
Hospitals frequently experience sudden shortages of critical medicines while neighboring clinics hold unused or soon-to-expire stock of the exact same drug. Without cross-facility visibility, trend-aware burn forecasting, or expiry-aware matching, pharmacies react too late with emergency spot orders while surplus batches expire on shelves.

### Target Users & Stakeholders
* **Hospital Pharmacists & Inventory Managers:** Monitor real-time stockout runway, FEFO shelf risk, and batch expiry wastage exposure.
* **Regional Supply-Chain Coordinators:** Review constraint-validated transfer proposals (distance, safety buffers, cold-chain integrity) and execute inter-facility redistributions.
* **Procurement Officers:** Calculate supplier Reorder Points net of incoming transfers to prevent over-ordering.
* **Medical Directors:** Receive explainable AI root-cause briefings detailing why shortages happen and which actions eliminate clinical risk.

### Why the Solution Is Relevant
Conventional ERP spreadsheets track static stock counts inside single facilities and react only after stockouts occur. MedPulse AI unifies predictive burn modeling, expiry-first redistribution matching, and explainable AI reasoning into one proactive workflow.

---

## 2. Approach and Logic

### Overall Implementation Approach
MedPulse AI uses a decoupled React 19 + TypeScript + Vite frontend paired with a zero-trust Express 5 backend gateway (`server.ts` + `server/`). All algorithmic supply calculations run deterministically in `src/lib/compute/`, while Generative AI decision briefings execute exclusively server-side with SHA-256 LRU caching and an instant heuristic fallback.

### Architecture Decisions & Trade-offs
* **Server-Side AI Gateway (`server/aiService.ts`):** Keeps `GEMINI_API_KEY` out of browser bundles, enforces input type guards, and falls back deterministically in `<10 ms` if no API key is configured.
* **Pure Compute Layer (`src/lib/compute/`):** Isolates stockout, expiry, redistribution, and procurement math from React/DOM dependencies for high reliability and unit testability.
* **In-Memory SHA-256 LRU Cache (`server/cache.ts`):** Caches up to 100 validated supply snapshots so repeat AI briefing requests resolve from cache (`cached: true`).
* **Native SVG Visualization Engine:** Renders the 3-facility network map, sparklines, and expiry wastage bars via lightweight inline SVGs paired with `.sr-only` screen-reader twins.

### Core Algorithms & Workflows
* **Predictive Stockout Runway (`stockoutEngine.ts`):** Computes a clamped trend acceleration multiplier (`0.75x–1.50x`) over recent burn history to derive `effectiveDailyBurn` and `daysUntilStockout`.
* **Expiry Wastage Projection (`expiryEngine.ts`):** Computes `projectedWastageUnits = max(0, stockUnits - floor(dailyConsumption * daysUntilExpiry))` and assigns `PRIORITY_TRANSFER`, `FEFO_ROTATION`, or `MONITOR`.
* **Smart Resource Redistribution (`redistributionEngine.ts`):** Prioritizes donors with expiring surplus while preserving donor `14-day` safety buffers, verifying `<= 150 km` transport distance, and enforcing cold-chain capability for temperature-sensitive items (e.g., Medicine Y).
* **Net-of-Transfer Procurement (`procurementEngine.ts`):** Evaluates supplier `Reorder Point = ceil(dailyBurn * (leadTimeDays + safetyBufferDays))` against post-transfer effective stock.

### Technology Choices
* **Frontend:** React 19, TypeScript (strict), Vite 6, Tailwind CSS v4
* **Backend:** Node.js, Express 5, `tsx`, Helmet, CORS, `express-rate-limit`
* **Artificial Intelligence:** Google Gemini (`@google/generative-ai`) with heuristic fallback
* **Testing & Linting:** Vitest, JSDOM, `@testing-library/react`, Oxlint (`oxlint`)

---

## 3. How the Solution Works

### Main Application Features
* **Predictive Stockout Intelligence:** Highlights imminent shortages (e.g., Facility A running out of Medicine X in `4.0` days with `5` units at `1.25/day`) alongside 7-day trend sparklines and live telemetry editing.
* **Medicine Expiry Intelligence:** Visualizes consumed vs. at-risk units (e.g., Facility B holding `100` units of Medicine X expiring in `18` days -> `64` units at wastage risk).
* **Smart Resource Redistribution:** Generates and executes inter-facility transfer proposals for authorized staff, updating facility balances immediately.
* **Intelligent Procurement Planning:** Computes supplier purchase quantities after accounting for pending/approved transfers.
* **AI Decision Intelligence:** Explains root causes, affected facilities, and priority actions in English, Arabic (RTL), Spanish, French, or Hindi.

### End-to-End Data Flow

```text
[Facility Inventory & Burn Simulator (React 19 + localStorage)]
                        │
                        ▼
[Pure Compute Engine (Stockout, Expiry, Redistribution, ROP)]
                        │
                        ▼
[Express 5 Gateway (/api/supply-insights + Validators + Helmet)]
                        │
          ┌─────────────┴─────────────┐
          ▼                           ▼
[SHA-256 LRU Cache]      [Gemini AI / Heuristic Fallback]
```

### Setup and Running

```bash
# Install dependencies
npm install

# Configure environment (optional GEMINI_API_KEY)
cp .env.example .env

# Start Express 5 backend (http://localhost:3001)
npm run server:dev

# Start Vite frontend (http://localhost:5173)
npm run dev
```

### Verification Commands

```bash
npm run lint
npm run build
npm run test:run
```

---

## 4. Assumptions Made

### Explicit Assumptions
* Baseline inventory records use the 3-facility, 3-medicine realistic network from the problem specification (`Facility A`, `Facility B`, `Facility C` and `Medicine X`, `Medicine Y`, `Medicine Z`).
* Donor facilities retain a `14-day` safety buffer before exporting surplus stock, and inter-facility transfers assume a `150 km` regional road radius at `45 km/h` average transit speed plus `0.5h` dispatch handling.

### Constraints & Known Limitations
* No physical pharmacy ERP or live IoT cold-chain sensors are connected; telemetry and transfer execution operate on simulated data persisted in browser `localStorage`.
* When `GEMINI_API_KEY` is not set or an upstream quota limit occurs, `/api/supply-insights` serves deterministic heuristic briefings rather than live LLM text.

---

## 5. Security & Defensive Architecture
* Server-side AI execution only (`GEMINI_API_KEY` never exposed to Vite client bundles).
* Helmet CSP, dynamic CORS allowlist, `15kb` JSON payload cap, and `30 req/min` rate limiting on AI endpoints.
* Strict runtime type guards (`server/validators.ts`), dynamic control-character sanitization, CWE-209 generic 500 error responses, and per-user `firestore.rules`.

---

## 6. Accessibility (WCAG 2.2 AA)
* Semantic landmarks (`<header>`, `<nav role="tablist">`, `<main>`, `<section>`, `<footer>`) and skip-to-content link.
* Screen-reader-only (`.sr-only`) structured text twins paired with every SVG diagram and sparkline.
* Color-independent status badges, `:focus-visible` outlines, `<fieldset>`/`<label htmlFor>` form bindings, and automatic `dir="rtl"` + `.font-arabic` for Arabic briefings.

---

## 7. Testing Results

| Test Suite | Purpose | Tests | Status |
|---|---|---|---|
| `src/test/stockout.test.ts` | Pure compute (stockout, expiry, procurement, bounds) | 9 | ✅ Passing |
| `src/test/redistribution.test.ts` | Redistribution constraints & `useSupplyIntelligence` hook | 3 | ✅ Passing |
| `src/test/rendering.test.tsx` | Layout landmarks, `.sr-only` twins & RTL rendering | 3 | ✅ Passing |
| `src/test/dom.test.tsx` | User flows (tabs, stock editing, transfer approval, AI brief) | 4 | ✅ Passing |
| `src/test/api.test.ts` | Express 5 HTTP endpoints, cache hit & 400 validation | 4 | ✅ Passing |
| **TOTAL** | **Full Verification Suite** | **23 / 23** | **✅ 100% Passing** |

---

## 8. Project Structure

```text
src/
├── components/         # Memoized UI panels (Dashboard, Expiry, Redistribution, Procurement, Intelligence)
├── config/             # Client-safe Firebase config
├── context/            # AppContext provider & separated types
├── hooks/              # useSupplyIntelligence & useAiBriefing
├── lib/
│   ├── compute/        # Pure deterministic compute engines
│   └── constants/      # 3-facility network, medicines, presets, translations
├── services/           # localStorage safeParse persistence & API client
├── test/               # 5 domain-split Vitest suites
└── types/              # Strict TypeScript definitions (zero `any`)
server/                 # Express 5 cache, validators, middleware & AI service
server.ts               # Gateway entry point (64 lines)
docs/                   # PLAN.md, DECISIONS.md, CODE_QUALITY_REPORT.md
```
