# Problem Statement Alignment — MedPulse AI

## 1. Problem Definition
Healthcare facilities routinely suffer preventable shortages of essential medicines alongside simultaneous expiry wastage at nearby facilities because inventory records, demand trends, and expiration windows are siloed. **MedPulse AI** transforms static inventory snapshots into predictive supply-chain intelligence and coordinated inter-facility redistribution.

## 2. Feature to Requirement Mapping

### §1.1 Predictive Stockout Intelligence
- **Challenge:** Unexpected shortages of essential medicines without early warning.
- **Alignment:** `src/lib/compute/stockoutEngine.ts` calculates trend-weighted daily burn and Days-of-Supply (`daysUntilStockout`), flagging Facility A's Medicine X (`5` units at `1.25/day` = `4.0` days) as `Critical` inside `PredictiveDashboard.tsx`.

### §1.2 Medicine Expiry Intelligence
- **Challenge:** Expiry of medicines due to poor demand planning and invisibility.
- **Alignment:** `src/lib/compute/expiryEngine.ts` computes `projectedWastageUnits` before expiry (`Facility B` Medicine X: `100` units, `2/day`, `18d` expiry = `64` units at wastage risk) and assigns `PRIORITY_TRANSFER` or `FEFO_ROTATION` in `ExpiryIntelligencePanel.tsx`.

### §1.3 Smart Resource Redistribution
- **Challenge:** Unused surplus sitting at a nearby facility while another faces shortage.
- **Alignment:** `src/lib/compute/redistributionEngine.ts` matches expiring/surplus donors to imminent deficits while enforcing donor safety buffers, transport distance limits (`<= 150 km`), and cold-chain capability (`Medicine Y`), generating approvable transfer proposals in `RedistributionPanel.tsx`.

### §1.4 Intelligent Procurement Planning
- **Challenge:** Delayed procurement or redundant over-ordering after transfers.
- **Alignment:** `src/lib/compute/procurementEngine.ts` computes supplier Reorder Points (`ROP = dailyBurn * (leadTimeDays + safetyBufferDays)`) using post-redistribution effective stock in `ProcurementPanel.tsx`.

### §1.5 AI Decision Intelligence
- **Challenge:** Explaining *why* a shortage occurs, *which* facilities are affected, and *what* action mitigates risk.
- **Alignment:** `server/aiService.ts` + `AiDecisionPanel.tsx` synthesize root-cause explanations and action plans via server-side Gemini with instant heuristic fallback and SHA-256 caching.
