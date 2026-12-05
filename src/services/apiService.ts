// ============================================================
// src/services/apiService.ts
// Client HTTP wrapper for Express 5 /api/supply-insights gateway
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

interface BriefingRequestParams {
  language: SupportedLanguage;
  focusQuestion: string;
  predictions: StockoutPrediction[];
  expiryRisks: ExpiryRiskAssessment[];
  records: InventoryRecord[];
  proposals: TransferProposal[];
}

function serializeBriefingPayload(params: BriefingRequestParams): string {
  const expiryMap = new Map(params.expiryRisks.map((e) => [e.recordId, e]));
  const recordMap = new Map(params.records.map((r) => [r.recordId, r]));
  const items = params.predictions.map((p) => ({
    facilityName: p.facilityName,
    medicineName: p.medicineName,
    stockUnits: p.stockUnits,
    dailyConsumption: recordMap.get(p.recordId)?.dailyConsumption ?? p.effectiveDailyBurn,
    daysUntilStockout: p.daysUntilStockout,
    daysUntilExpiry: expiryMap.get(p.recordId)?.daysUntilExpiry ?? 30,
    projectedWastageUnits: expiryMap.get(p.recordId)?.projectedWastageUnits ?? 0,
  }));
  const proposals = params.proposals.slice(0, 8).map((t) => ({
    fromFacilityName: t.fromFacilityName, toFacilityName: t.toFacilityName,
    medicineName: t.medicineName, transferUnits: t.transferUnits, expiryUnitsSaved: t.expiryUnitsSaved,
  }));
  return JSON.stringify({ language: params.language, focusQuestion: params.focusQuestion, items, proposals });
}

/** Sends validated supply telemetry to Express 5 /api/supply-insights gateway. */
export async function fetchSupplyBriefing(params: BriefingRequestParams): Promise<AiDecisionBriefing> {
  const response = await fetch(`${API_BASE}/api/supply-insights`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: serializeBriefingPayload(params),
  });
  if (!response.ok) throw new Error(`API error (${response.status})`);
  return (await response.json()) as AiDecisionBriefing;
}
