# Efficiency & Performance Manifest — MedPulse AI

## 1. In-Memory SHA-256 LRU Caching (`server/cache.ts`)
- Incoming validated `/api/supply-insights` payloads are hashed via `crypto.createHash('sha256')` (16-char digest).
- Results are cached in a bounded `Map` (`MAX_CACHE_ENTRIES = 100`) with LRU eviction on capacity.
- Identical telemetry requests return in `<10 ms` without incurring duplicate Gemini API latency or quota cost.

## 2. Native SVG Visualizations (Zero Heavy Chart Libraries)
- `NetworkFlowSvg.tsx` (3-facility regional topology & transfer arcs), `Sparkline.tsx` (7-day consumption trends), and `ExpiryIntelligencePanel.tsx` (wastage bar chart) are rendered using lightweight native SVGs.
- Avoids Chart.js, Recharts, or D3 bundle bloat.

## 3. Frontend Render Optimization
- Presentation components are wrapped in `React.memo`.
- Expensive network computations (stockout forecasts, expiry assessments, redistribution matches, procurement plans, KPIs) are memoized in `useSupplyIntelligence.ts` via `useMemo`.
- Event handlers in `AppContext.tsx` and `useAiBriefing.ts` are stabilized with `useCallback`.
- Build compilers (`typescript`, `vite`, `tailwindcss`, `@types/node`) reside in `dependencies` for reliable cloud builds.
