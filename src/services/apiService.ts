// ============================================================
// src/services/apiService.ts
// Client HTTP wrapper for Express 5 /api/supply-insights gateway
// Never calls Gemini directly from browser (zero-trust custody)
// ============================================================
import type {
  AiDecisionBriefing,
  ExpiryRiskAssessment,
  InventoryRecord,
  StockoutPrediction,
  SupportedLanguage,
  TransferProposal,
} from '@/types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export async function fetchSupplyBriefing(params: {
  language: SupportedLanguage;
  focusQuestion: string;
  predictions: StockoutPrediction[];
  expiryRisks: ExpiryRiskAssessment[];
  records: InventoryRecord[];
  proposals: TransferProposal[];
}): Promise<AiDecisionBriefing> {
  const expiryMap = new Map(params.expiryRisks.map((e) => [e.recordId, e]));
  const recordMap = new Map(params.records.map((r) => [r.recordId, r]));

  const items = params.predictions.map((p) => {
    const exp = expiryMap.get(p.recordId);
    const rec = recordMap.get(p.recordId);
    return {
      facilityName: p.facilityName,
      medicineName: p.medicineName,
      stockUnits: p.stockUnits,
      dailyConsumption: rec?.dailyConsumption ?? p.effectiveDailyBurn,
      daysUntilStockout: p.daysUntilStockout,
      daysUntilExpiry: exp?.daysUntilExpiry ?? 30,
      projectedWastageUnits: exp?.projectedWastageUnits ?? 0,
    };
  });

  const proposals = params.proposals.slice(0, 8).map((t) => ({
    fromFacilityName: t.fromFacilityName,
    toFacilityName: t.toFacilityName,
    medicineName: t.medicineName,
    transferUnits: t.transferUnits,
    expiryUnitsSaved: t.expiryUnitsSaved,
  }));

  const response = await fetch(`${API_BASE}/api/supply-insights`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: params.language,
      focusQuestion: params.focusQuestion,
      items,
      proposals,
    }),
  });

  if (!response.ok) {
    throw new Error(`API error (${response.status})`);
  }
  return (await response.json()) as AiDecisionBriefing;
}
