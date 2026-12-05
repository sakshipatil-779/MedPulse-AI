# Code Quality Manifest — MedPulse AI

## 1. Architectural Layer Segregation
- `src/types/` — Centralized TypeScript interfaces and enums with zero `any`.
- `src/lib/compute/` — Pure deterministic mathematical engines (`stockoutEngine.ts`, `expiryEngine.ts`, `redistributionEngine.ts`, `procurementEngine.ts`) with zero DOM or React imports.
- `src/lib/constants/` — Domain baselines (`facilities.ts`, `medicines.ts`, `translations.ts`) re-exported via `src/lib/constants.ts`.
- `src/services/` — Defensive I/O (`storageService.ts` with `safeParse<T>()`, `apiService.ts`).
- `src/context/` & `src/hooks/` — Separated types (`context/types.ts`), memoized state derivation (`useSupplyIntelligence.ts`, `useAiBriefing.ts`).
- `src/components/` — `React.memo` presentation modules grouped by domain.
- `server/` & `server.ts` — Modular Express 5 gateway (`cache.ts`, `validators.ts`, `middleware.ts`, `aiService.ts`).

## 2. Compiler & Linter Discipline
- TypeScript `strict: true`, `noImplicitAny: true`, `strictNullChecks: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `"exclude": ["src/test"]`, no deprecated `baseUrl`.
- `src/vite-env.d.ts` provides `vite/client` typings.
- `.oxlintrc.json` enforces `react/rules-of-hooks` and `react/only-export-components` with 0 errors and 0 warnings.
- Every source and test module is kept <= 200 lines; functions <= 25–30 lines.

## 3. Repository Governance
- `.github/workflows/ci.yml`, `.editorconfig`, `.pre-commit-config.yaml`, `LICENSE`, `docs/DECISIONS.md`, `docs/PLAN.md`, and `docs/CODE_QUALITY_REPORT.md`.
