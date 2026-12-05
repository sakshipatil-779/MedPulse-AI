# Architecture Decision Records (ADRs) — MedPulse AI

## ADR-001: Decoupled React 19 + Express 5 Gateway Architecture
- **Decision:** Separate the React 19 + Tailwind CSS v4 frontend from a modular Express 5 Node.js backend (`server.ts` + `server/routes.ts`, `middleware.ts`, `validators.ts`, `cache.ts`, `aiService.ts`).
- **Rationale:** Guarantees server-side AI API key custody (`GEMINI_API_KEY`), strict perimeter validation, and single-origin Render SPA serving via Express 5 `*splat`.

## ADR-002: Pure Deterministic Compute Layer (`src/lib/compute/`)
- **Decision:** Isolate stockout forecasting, expiry wastage, constrained redistribution matching, trend-adjusted procurement planning, and baseline decision synthesis into pure TypeScript functions.
- **Rationale:** Enables sub-millisecond recalculation on live edits and comprehensive unit test coverage of boundary cases and `RangeError` guards.

## ADR-003: Strict AST Module (<= 200 Lines) & Function (<= 25 Lines) Limits
- **Decision:** Decompose every compute helper, context hook, server route, and UI sub-component so zero functions exceed 25 lines and zero modules exceed 150 lines.
- **Rationale:** Eliminates monolithic blocks, minimizes cyclomatic complexity, and maximizes maintainability.

## ADR-004: Zero-Trust Perimeter & Prompt-Injection Defense
- **Decision:** Enforce Helmet CSP (`frame-ancestors 'none'`), `medpulse`-scoped CORS origins, 15 KB payload caps, 30 req/min rate limiting, strict language/range validation, `<operator_query>` prompt delimiters, and CWE-209 generic error responses.
- **Rationale:** Protects credentials, rejects malformed payloads with HTTP `400`, and prevents prompt injection or error disclosure.

## ADR-005: Separate `vite.config.ts` and `vitest.config.ts`
- **Decision:** Keep `vite.config.ts` importing exclusively from `'vite'` (in `dependencies`) and place Vitest configuration in `vitest.config.ts`.
- **Rationale:** Ensures `NODE_ENV=production` cloud builds (e.g., Render) execute `vite build` cleanly without requiring `devDependencies`.

## ADR-006: WCAG 2.2 AA Accessibility & Native SVG Twins
- **Decision:** Enforce 44px minimum touch targets, table `<caption class="sr-only">` + `scope="col"`, `.sr-only` structured text twins for every SVG graphic, `prefers-reduced-motion` support, and automatic root `dir="rtl"` for Arabic.
- **Rationale:** Ensures barrier-free keyboard, screen-reader, and multilingual usability without chart library bloat.
