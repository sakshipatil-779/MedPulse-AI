# Architecture Decision Records (ADRs) — MedPulse AI

## ADR-001: Decoupled React 19 + Express 5 Gateway Architecture
- **Decision:** Separate the React 19 + Tailwind CSS v4 frontend from an Express 5 Node.js backend (`server.ts` + `server/`).
- **Rationale:** Guarantees server-side AI API key custody (`GEMINI_API_KEY`), strict perimeter validation, and clean SPA static serving via Express 5 `*splat`.

## ADR-002: Pure Deterministic Compute Layer (`src/lib/compute/`)
- **Decision:** Isolate stockout forecasting, expiry wastage, redistribution matching, and procurement planning into pure TypeScript functions with zero DOM/React dependencies.
- **Rationale:** Enables deterministic sub-millisecond recalculation on telemetry edits and 100% unit test coverage of boundary cases and `RangeError` guards.

## ADR-003: Strict Module (<= 200 Lines) & Function (<= 25–30 Lines) Limits
- **Decision:** Decompose constants, compute engines, UI views, server modules, and test suites into domain-focused modules capped at <= 200 lines.
- **Rationale:** Minimizes cyclomatic complexity, prevents monolithic drift, and maximizes maintainability.

## ADR-004: Zero-Trust AI Perimeter & Deterministic Heuristic Fallback
- **Decision:** Apply Helmet CSP, dynamic CORS, 15 KB payload limits, 30 req/min rate limiting, strict type guards, dynamic control-character stripping, CWE-209 safe error responses, and deterministic fallback when `GEMINI_API_KEY` is absent or upstream fails.
- **Rationale:** Protects credentials, defends against prompt injection/DoS, and ensures uninterrupted decision intelligence offline or in test environments.

## ADR-005: In-Memory SHA-256 Hash-Keyed LRU Cache
- **Decision:** Cache validated `/api/supply-insights` responses in a 100-entry SHA-256 LRU `Map` (`server/cache.ts`).
- **Rationale:** Eliminates duplicate Gemini calls for identical facility telemetry snapshots and delivers <10 ms repeat response times.

## ADR-006: Native SVG Visualizations with WCAG 2.2 AA Twin Representations
- **Decision:** Render network topology, sparklines, and expiry wastage bars using lightweight inline SVGs paired with `.sr-only` structured lists instead of Chart.js/Recharts.
- **Rationale:** Eliminates heavy bundle bloat while ensuring 100% screen-reader accessibility, keyboard navigation, and RTL support.
