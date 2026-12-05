// ============================================================
// src/lib/compute/decisionEngine.ts
// Instant deterministic AI Decision Intelligence synthesis (client-side baseline)
// ============================================================
import type {
  AiDecisionBriefing,
  ExpiryRiskAssessment,
  ProcurementRecommendation,
  StockoutPrediction,
  SupportedLanguage,
  TransferProposal,
} from '@/types';

function formatBaselineHeadline(critical: StockoutPrediction | undefined, language: SupportedLanguage): string {
  if (!critical) return 'All facilities maintain healthy safety stock across monitored medicines.';
  if (language === 'ar') {
    return `تنبيه إمداد: ${critical.facilityName} يواجه نفاد ${critical.medicineName} خلال ${critical.daysUntilStockout} أيام (${critical.predictedStockoutDate})`;
  }
  return `Supply Risk: ${critical.facilityName} faces ${critical.medicineName} stockout in ${critical.daysUntilStockout}d (${critical.predictedStockoutDate})`;
}

function buildRecommendedActionList(
  proposals: TransferProposal[],
  procurementPlan: ProcurementRecommendation[]
): string[] {
  const transferActions = proposals.slice(0, 3).map(
    (p) => `Transfer ${p.transferUnits}u of ${p.medicineName} from ${p.fromFacilityName} to ${p.toFacilityName} (saves ${p.expiryUnitsSaved}u from expiry).`
  );
  const orderActions = procurementPlan
    .filter((o) => o.recommendedOrderUnits > 0)
    .slice(0, 2)
    .map((o) => `Order ${o.recommendedOrderUnits}u of ${o.medicineName} for ${o.facilityName} within ${o.recommendedOrderByDays}d (${o.leadTimeDays}d lead time).`);
  const combined = [...transferActions, ...orderActions];
  return combined.length > 0 ? combined : ['Maintain routine FEFO rotation and daily burn monitoring.'];
}

/** Synthesizes immediate explainable root-cause, facility impact, and action intelligence. */
export function synthesizeLocalDecisionBriefing(params: {
  language: SupportedLanguage;
  predictions: StockoutPrediction[];
  expiryRisks: ExpiryRiskAssessment[];
  proposals: TransferProposal[];
  procurementPlan: ProcurementRecommendation[];
}): AiDecisionBriefing {
  const critical = params.predictions.find((p) => p.isAtRisk) ?? params.predictions[0];
  const wastageTotal = params.expiryRisks.reduce((s, e) => s + e.projectedWastageUnits, 0);
  const savedUnits = params.proposals.reduce((s, p) => s + p.expiryUnitsSaved, 0);
  const topProposal = params.proposals[0];
  const affected = Array.from(new Set(params.predictions.filter((p) => p.isAtRisk).map((p) => p.facilityName)));
  return {
    headline: formatBaselineHeadline(critical, params.language),
    rootCauseAnalysis: critical && topProposal
      ? `${critical.facilityName} consumes ${critical.medicineName} at ${critical.effectiveDailyBurn}/day (${critical.stockUnits}u remaining), while ${topProposal.fromFacilityName} holds expiring stock driving ${wastageTotal}u network wastage exposure.`
      : `Network burn rates are currently balanced against shelf-life windows (${wastageTotal}u projected wastage).`,
    affectedFacilities: affected.length > 0 ? affected : ['All Facilities Healthy'],
    recommendedActions: buildRecommendedActionList(params.proposals, params.procurementPlan),
    projectedImpactSummary: `${params.proposals.length} redistribution transfer(s) rescue ${savedUnits} expiring unit(s) and extend critical runway.`,
    source: 'heuristic',
    cached: false,
    generatedAt: new Date().toISOString(),
  };
}
