# Code Quality Manifest — MedPulse AI

## 1. Architectural Layer Segregation
- `src/types/` — Centralized TypeScript interfaces and enums with zero `any`.
- `src/lib/compute/` — Pure deterministic mathematical engines (`asserts.ts`, `stockoutEngine.ts`, `expiryEngine.ts`, `redistributionEngine.ts`, `procurementEngine.ts`, `decisionEngine.ts`) with zero DOM or React imports.
- `src/lib/constants/` — Domain baselines (`facilities.ts`, `medicines.ts`, `translations.ts`) re-exported via `src/lib/constants.ts`.
- `src/services/` — Defensive I/O (`storageService.ts` with `safeParse<T>()` + structural validators, `apiService.ts`).
- `src/context/` & `src/hooks/` — Separated types (`context/types.ts`), state helpers (`supplyStateHelpers.ts`), memoized derivation (`useSupplyIntelligence.ts`, `useAiBriefing.ts`).
- `src/components/` — `React.memo` presentation modules grouped by domain (`Dashboard/`, `Expiry/`, `Redistribution/`, `Procurement/`, `Intelligence/`, `Layout/`, `shared/`).
- `server/` & `server.ts` — Modular Express 5 gateway (`cache.ts`, `validators.ts`, `middleware.ts`, `aiService.ts`, `routes.ts`).

## 2. AST Module & Function Length Compliance
- **Module Cap (<= 200 lines):** 100% of modules are <= 143 lines (`server.ts` is 32 lines).
- **Function Cap (<= 25 lines):** **0 functions exceed 25 lines** across `src/`, `server/`, and `server.ts`.
- TypeScript `strict: true`, `noImplicitAny: true`, `strictNullChecks: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `"exclude": ["src/test"]`, zero deprecated `baseUrl`.
- Oxlint (`.oxlintrc.json`) passes with **0 errors and 0 warnings**.

## 3. Repository Governance
- `.github/workflows/ci.yml`, `.editorconfig`, `.pre-commit-config.yaml`, `LICENSE`, `docs/DECISIONS.md`, `docs/PLAN.md`, `docs/CODE_QUALITY_REPORT.md`, and `render.yaml`.
