// ============================================================
// src/types/intelligence.ts
// Predictive stockout, expiry, redistribution, procurement & AI types
// ============================================================
import type { RiskLevel } from './inventory';

export interface StockoutPrediction {
  recordId: string;
  facilityId: string;
  facilityName: string;
  medicineId: string;
  medicineName: string;
  stockUnits: number;
  effectiveDailyBurn: number;
  trendMultiplier: number;
  daysUntilStockout: number;
  predictedStockoutDate: string;
  forecastConfidence: number;
  riskLevel: RiskLevel;
  isAtRisk: boolean;
}

export type ExpiryAction = 'PRIORITY_TRANSFER' | 'FEFO_ROTATION' | 'MONITOR';

export interface ExpiryRiskAssessment {
  recordId: string;
  facilityId: string;
  facilityName: string;
  medicineId: string;
  medicineName: string;
  batchCode: string;
  stockUnits: number;
  daysUntilExpiry: number;
  projectedConsumedBeforeExpiry: number;
  projectedWastageUnits: number;
  estimatedLossUsd: number;
  recommendedAction: ExpiryAction;
  severity: RiskLevel;
}

export interface TransferProposal {
  proposalId: string;
  medicineId: string;
  medicineName: string;
  fromFacilityId: string;
  fromFacilityName: string;
  toFacilityId: string;
  toFacilityName: string;
  transferUnits: number;
  distanceKm: number;
  estimatedTransitHours: number;
  donorBatchExpiryDays: number;
  coldChainVerified: boolean;
  expiryUnitsSaved: number;
  recipientDaysBefore: number;
  recipientDaysAfter: number;
  urgency: RiskLevel;
  rationale: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface ProcurementRecommendation {
  medicineId: string;
  medicineName: string;
  facilityId: string;
  facilityName: string;
  currentStock: number;
  effectiveDailyBurn: number;
  expectedDemandUnits: number;
  netInboundUnits: number;
  effectiveStockAfterTransfers: number;
  reorderPointUnits: number;
  recommendedOrderUnits: number;
  recommendedOrderByDays: number;
  estimatedCostUsd: number;
  leadTimeDays: number;
  urgency: RiskLevel;
  reason: string;
}

export interface AiDecisionBriefing {
  headline: string;
  rootCauseAnalysis: string;
  affectedFacilities: string[];
  recommendedActions: string[];
  projectedImpactSummary: string;
  source: 'gemini' | 'heuristic';
  cached: boolean;
  generatedAt: string;
}
