# Problem Statement Alignment — MedPulse AI

## 1. Problem Definition
Healthcare facilities routinely suffer preventable shortages of essential medicines alongside simultaneous expiry wastage at nearby facilities because inventory records, consumption trends, and expiration windows are siloed. **MedPulse AI** turns digital inventory records and simulated supply-chain data into proactive stockout prediction, expiry mitigation, constrained inter-facility redistribution, procurement planning, and explainable AI decision intelligence.

## 2. Feature to Requirement Mapping

### §1.1 Predictive Stockout Intelligence
- **Challenge:** Unexpected shortages of essential medicines without knowing what runs out and when.
- **Alignment:** `src/lib/compute/stockoutEngine.ts` computes trend-weighted daily burn, Days-of-Supply, exact `predictedStockoutDate`, and `forecastConfidence`. On the Section 4 realistic baseline (`Facility A`, `Medicine X`: `5u` at `1.25/day`), it predicts critical stockout in `4.0` days with a live 3×3 Cross-Facility Matrix (`FacilityMedicineMatrix.tsx`) and 7-day trend sparklines.

### §1.2 Medicine Expiry Intelligence
- **Challenge:** Medicines expiring unused due to poor demand visibility.
- **Alignment:** `src/lib/compute/expiryEngine.ts` calculates `projectedWastageUnits` before expiry (`Facility B`, `Medicine X`: `100u`, `2/day`, `18d` expiry -> `64u` wastage risk) and assigns `PRIORITY_TRANSFER` or `FEFO_ROTATION` in `ExpiryIntelligencePanel.tsx`.

### §1.3 Smart Resource Redistribution
- **Challenge:** Matching surplus facilities with deficit facilities under expiry dates, transportation constraints, and authorized sign-off.
- **Alignment:** `src/lib/compute/redistributionEngine.ts` matches surplus donors to deficits while retaining donor `14-day` safety buffers, capping transferred units by what the recipient consumes before donor expiry, verifying cold-chain fleet & configurable transit limits (`TransportConstraintsBar.tsx`), and recording authorized personnel approvals (`TransferAuditPanel` in `RedistributionPanel.tsx`).

### §1.4 Intelligent Procurement Planning
- **Challenge:** Delayed or redundant purchasing ignoring trends, transfers, expected demand, and lead times.
- **Alignment:** `src/lib/compute/procurementEngine.ts` computes trend-adjusted 30-day expected demand, Reorder Points (`ROP = ceil(effectiveBurn * (leadTimeDays + safetyBufferDays))`), order-by windows, and purchase quantities net of active redistribution transfers in `ProcurementPanel.tsx`.

### §1.5 AI Decision Intelligence
- **Challenge:** Explaining why a shortage occurs, which facilities are affected, and what action mitigates risk.
- **Alignment:** `decisionEngine.ts` + `server/aiService.ts` + `AiDecisionPanel.tsx` provide immediate local root-cause synthesis plus on-demand Gemini-enhanced briefings with SHA-256 caching and RTL support.
