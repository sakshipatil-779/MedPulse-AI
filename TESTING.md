# Testing & QA Automation Manifest — MedPulse AI

## 1. Test Stack & Environment
- **Runner:** Vitest (`vitest.config.ts`) with V8 coverage
- **DOM Simulation:** JSDOM + `@testing-library/react`, `@testing-library/jest-dom`
- **HTTP Integration:** Ephemeral Node HTTP server (`createApp()` in `server.ts`)

## 2. Five-Tier Domain-Split Test Suites

| Suite | Tier & Scope | Verified Tests | Status |
|---|---|---|---|
| `src/test/stockout.test.ts` | Tier 1: Pure compute (stockout runway, trend clamp, `RangeError` bounds, expiry wastage, procurement ROP) | 9 / 9 | Passing |
| `src/test/redistribution.test.ts` | Tier 2: Redistribution matcher constraints (cold-chain, distance) & `useSupplyIntelligence` hook state | 3 / 3 | Passing |
| `src/test/rendering.test.tsx` | Tier 3: Semantic landmarks, `.sr-only` SVG twins, RTL `dir="rtl"` + `.font-arabic` | 3 / 3 | Passing |
| `src/test/dom.test.tsx` | Tier 4: Tab navigation, live stock edits, transfer execution, AI briefing fetch flow | 4 / 4 | Passing |
| `src/test/api.test.ts` | Tier 5: Express 5 `/api/health`, `/api/supply-insights` SHA-256 cache hit, HTTP 400 validation, `*splat` fallback | 4 / 4 | Passing |
| **TOTAL** | **Full Verification Suite** | **23 / 23** | **100% Passing** |

## 3. Execution Commands

```bash
npm run test:run
npm run test:coverage
npm run lint
npm run build
```
