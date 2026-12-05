# Testing & QA Automation Manifest — MedPulse AI

## 1. Test Stack & Environment
- **Runner:** Vitest (`vitest.config.ts`) with V8 coverage
- **DOM Simulation:** JSDOM + `@testing-library/react`, `@testing-library/jest-dom`
- **HTTP Integration:** Ephemeral Node HTTP server (`createApp()` in `server.ts`)

## 2. Five-Tier Domain-Split Test Suites

| Suite | Tier & Scope | Verified Tests | Status |
|---|---|---|---|
| `src/test/stockout.test.ts` | Tier 1: Pure compute (stockout date/confidence, trend clamp, `RangeError` bounds, expiry wastage, procurement ROP, decision synthesis) | 7 / 7 | Passing |
| `src/test/redistribution.test.ts` | Tier 2: Redistribution matcher (distance, transit hours, cold-chain fleet, expiry-capped transfer) & `useSupplyIntelligence` hook | 4 / 4 | Passing |
| `src/test/rendering.test.tsx` | Tier 3: Semantic landmarks, `aria-labelledby`, 3×3 matrix, `.sr-only` SVG twins, 44px touch targets & root `dir="rtl"` | 4 / 4 | Passing |
| `src/test/dom.test.tsx` | Tier 4: User flows (authorized transfer sign-off & audit log, live stock edits, tab switching, local + API AI brief) | 4 / 4 | Passing |
| `src/test/api.test.ts` | Tier 5: Express 5 `/api/health`, Helmet `frame-ancestors`, SHA-256 cache hit, HTTP 400 on bad language / negative stock / malformed JSON, `*splat` fallback | 4 / 4 | Passing |
| **TOTAL** | **Full Verification Suite** | **23 / 23** | **100% Passing** |

## 3. Execution Commands

```bash
npm run test:run
npm run test:coverage
npm run lint
npm run build
```
