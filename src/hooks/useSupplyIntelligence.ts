// ============================================================
// src/hooks/useSupplyIntelligence.ts
// Memoized supply intelligence hook (<= 25 lines per function)
// ============================================================
import { useMemo } from 'react';
import { useAppContext } from '@/context/AppContext';
import {
  computeAllExpiryRisks,
  computeAllStockoutPredictions,
  computeProcurementPlan,
  generateRedistributionProposals,
  synthesizeLocalDecisionBriefing,
} from '@/lib/supplyCompute';
import type { ExpiryRiskAssessment, StockoutPrediction, TransferProposal } from '@/types';

function applyProposalDecisions(raw: TransferProposal[], approvedIds: string[], rejectedIds: string[]): TransferProposal[] {
  return raw.map((p) => {
    if (approvedIds.includes(p.proposalId)) return { ...p, status: 'approved' as const };
    if (rejectedIds.includes(p.proposalId)) return { ...p, status: 'rejected' as const };
    return p;
  });
}

function computeDashboardKpis(preds: StockoutPrediction[], risks: ExpiryRiskAssessment[], proposals: TransferProposal[]) {
  return {
    criticalCount: preds.filter((p) => p.isAtRisk).length,
    totalWastageUnits: risks.reduce((s, e) => s + e.projectedWastageUnits, 0),
    potentialSavingsUsd: risks.reduce((s, e) => s + e.estimatedLossUsd, 0),
    activeProposals: proposals.filter((p) => p.status === 'pending').length,
    unitsSavedByTransfers: proposals.reduce((s, p) => s + p.expiryUnitsSaved, 0),
  };
}

/** Derives stockout, expiry, constrained redistribution, procurement, and baseline decision brief. */
export function useSupplyIntelligence() {
  const { facilities, medicines, records, transportConstraints, approvedProposalIds, rejectedProposalIds, language } = useAppContext();
  const predictions = useMemo(() => computeAllStockoutPredictions(records, facilities, medicines), [records, facilities, medicines]);
  const expiryRisks = useMemo(() => computeAllExpiryRisks(records, facilities, medicines), [records, facilities, medicines]);
  const proposals = useMemo(() => applyProposalDecisions(
    generateRedistributionProposals(records, facilities, medicines, transportConstraints),
    approvedProposalIds,
    rejectedProposalIds
  ), [records, facilities, medicines, transportConstraints, approvedProposalIds, rejectedProposalIds]);
  const procurementPlan = useMemo(() => computeProcurementPlan(records, facilities, medicines, proposals), [records, facilities, medicines, proposals]);
  const kpis = useMemo(() => computeDashboardKpis(predictions, expiryRisks, proposals), [predictions, expiryRisks, proposals]);
  const baselineBriefing = useMemo(() => synthesizeLocalDecisionBriefing({
    language, predictions, expiryRisks, proposals, procurementPlan,
  }), [language, predictions, expiryRisks, proposals, procurementPlan]);
  return { predictions, expiryRisks, proposals, procurementPlan, kpis, baselineBriefing };
}
