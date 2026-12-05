# System Engineering Plan & Requirements Traceability Matrix — MedPulse AI

## 1. Domain & Scope
- **Vertical:** Healthcare Supply-Chain & Hospital Pharmacy Operations
- **Core Objective:** Prevent essential medicine stockouts and expiry wastage across regional healthcare facilities through predictive forecasting, smart inter-facility redistribution, net-of-transfer procurement planning, and explainable AI decision intelligence.

## 2. Requirements Traceability Matrix (RTM)

| Req ID | Requirement Description | Priority | Target User | Implementation File(s) | Validation Method | Status |
|---|---|---|---|---|---|---|
| **REQ-01** | Predictive stockout forecasting using burn history & trend acceleration | `Must` | Hospital Pharmacist | `src/lib/compute/stockoutEngine.ts`, `PredictiveDashboard.tsx` | `src/test/stockout.test.ts` | Implemented |
| **REQ-02** | Medicine expiry intelligence projecting wastage & FEFO actions | `Must` | Inventory Manager | `src/lib/compute/expiryEngine.ts`, `ExpiryIntelligencePanel.tsx` | `src/test/stockout.test.ts` | Implemented |
| **REQ-03** | Smart surplus-to-deficit redistribution with distance & cold-chain constraints | `Must` | Supply Coordinator | `src/lib/compute/redistributionEngine.ts`, `RedistributionPanel.tsx` | `src/test/redistribution.test.ts`, `dom.test.tsx` | Implemented |
| **REQ-04** | Intelligent procurement planning (net-of-transfer ROP & lead time) | `Must` | Procurement Officer | `src/lib/compute/procurementEngine.ts`, `ProcurementPanel.tsx` | `src/test/stockout.test.ts`, `dom.test.tsx` | Implemented |
| **REQ-05** | Explainable AI Decision Intelligence with server-side Gemini & fallback | `Must` | Medical Director | `server/aiService.ts`, `AiDecisionPanel.tsx` | `src/test/api.test.ts`, `rendering.test.tsx` | Implemented |
| **REQ-06** | Realistic 3-facility baseline scenario (Fac A/B/C, Med X/Y/Z) + live simulator | `Must` | All Operators | `src/lib/constants/medicines.ts`, `InventoryEditorCard.tsx` | `src/test/stockout.test.ts`, `dom.test.tsx` | Implemented |
| **REQ-07** | Zero-trust Express 5 API perimeter (Helmet, CORS, 15 KB cap, rate limit) | `Must` | Security / Ops | `server.ts`, `server/middleware.ts`, `server/validators.ts` | `src/test/api.test.ts` | Implemented |
| **REQ-08** | WCAG 2.2 AA accessibility with `.sr-only` twins & RTL support | `Must` | All Users | `index.html`, `src/index.css`, `NetworkFlowSvg.tsx`, `AiDecisionPanel.tsx` | `src/test/rendering.test.tsx` | Implemented |

## 3. Acceptance Criteria
1. Baseline scenario accurately predicts Facility A Medicine X stockout in `4.0` days and Facility B Medicine X expiry wastage of `64` units, generating a transfer proposal from B to A.
2. `npm run lint` passes with 0 errors and 0 warnings.
3. `npm run build` (`tsc -b && vite build`) passes cleanly.
4. `npm run test:run` passes 100% across all 5 test suites.
