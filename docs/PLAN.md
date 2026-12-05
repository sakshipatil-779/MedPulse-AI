# System Engineering Plan & Requirements Traceability Matrix — MedPulse AI

## 1. Domain & Scope
- **Vertical:** Healthcare Supply-Chain & Hospital Pharmacy Operations
- **Core Objective:** Prevent essential medicine stockouts and expiry wastage across regional healthcare facilities through predictive forecasting, smart inter-facility redistribution under expiry and transport constraints, net-of-transfer procurement planning, and explainable AI decision intelligence.

## 2. Requirements Traceability Matrix (RTM)

| Req ID | Requirement Description | Priority | Target User | Implementation File(s) | Validation Method | Status |
|---|---|---|---|---|---|---|
| **REQ-01** | Predictive stockout forecasting (runway, date, confidence & 7d trend) | `Must` | Hospital Pharmacist | `stockoutEngine.ts`, `PredictiveDashboard.tsx` | `src/test/stockout.test.ts` | Verified |
| **REQ-02** | Medicine expiry intelligence projecting wastage & FEFO actions | `Must` | Inventory Manager | `expiryEngine.ts`, `ExpiryIntelligencePanel.tsx` | `src/test/stockout.test.ts` | Verified |
| **REQ-03** | Smart redistribution with expiry capping, transport constraints & sign-off | `Must` | Supply Coordinator | `redistributionEngine.ts`, `RedistributionPanel.tsx`, `TransportConstraintsBar.tsx` | `src/test/redistribution.test.ts`, `dom.test.tsx` | Verified |
| **REQ-04** | Trend-adjusted procurement planning (30d demand, ROP & lead time) | `Must` | Procurement Officer | `procurementEngine.ts`, `ProcurementPanel.tsx` | `src/test/stockout.test.ts`, `dom.test.tsx` | Verified |
| **REQ-05** | Explainable AI Decision Intelligence (local baseline + server Gemini) | `Must` | Medical Director | `decisionEngine.ts`, `server/aiService.ts`, `AiDecisionPanel.tsx` | `src/test/api.test.ts`, `dom.test.tsx` | Verified |
| **REQ-06** | Realistic 3-facility Section 4 matrix & live interactive simulator | `Must` | All Operators | `FacilityMedicineMatrix.tsx`, `InventoryEditorCard.tsx` | `src/test/rendering.test.tsx`, `dom.test.tsx` | Verified |
| **REQ-07** | Zero-trust Express 5 API perimeter (Helmet, strict CORS, 15 KB cap, rate limit) | `Must` | Security / Ops | `server.ts`, `server/middleware.ts`, `server/validators.ts` | `src/test/api.test.ts` | Verified |
| **REQ-08** | WCAG 2.2 AA accessibility (44px targets, `.sr-only` twins, tables, root RTL) | `Must` | All Users | `index.html`, `src/index.css`, `App.tsx`, `NetworkFlowSvg.tsx` | `src/test/rendering.test.tsx` | Verified |
