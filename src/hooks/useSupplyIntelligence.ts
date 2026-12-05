// ============================================================
// src/hooks/useSupplyIntelligence.ts
// Memoized supply-chain intelligence hook wrapping pure compute engines
// Zero setState inside useMemo; strictly derived data
// ============================================================
import { useMemo } from 'react';
import { useAppContext } from '@/context/AppContext';
import {
  computeAllExpiryRisks,
  computeAllStockoutPredictions,
  computeProcurementPlan,
  generateRedistributionProposals,
} from '@/lib/supplyCompute';

export function useSupplyIntelligence() {
  const { facilities, medicines, records, approvedProposalIds, rejectedProposalIds } = useAppContext();

  const predictions = useMemo(
    () => computeAllStockoutPredictions(records, facilities, medicines),
    [records, facilities, medicines]
  );

  const expiryRisks = useMemo(
    () => computeAllExpiryRisks(records, facilities, medicines),
    [records, facilities, medicines]
  );

  const proposals = useMemo(() => {
    const raw = generateRedistributionProposals(records, facilities, medicines);
    return raw.map((p) => {
      if (approvedProposalIds.includes(p.proposalId)) return { ...p, status: 'approved' as const };
      if (rejectedProposalIds.includes(p.proposalId)) return { ...p, status: 'rejected' as const };
      return p;
    });
  }, [records, facilities, medicines, approvedProposalIds, rejectedProposalIds]);

  const procurementPlan = useMemo(
    () => computeProcurementPlan(records, facilities, medicines, proposals),
    [records, facilities, medicines, proposals]
  );

  const kpis = useMemo(() => {
    const criticalCount = predictions.filter((p) => p.isAtRisk).length;
    const totalWastageUnits = expiryRisks.reduce((sum, e) => sum + e.projectedWastageUnits, 0);
    const potentialSavingsUsd = expiryRisks.reduce((sum, e) => sum + e.estimatedLossUsd, 0);
    const activeProposals = proposals.filter((p) => p.status === 'pending').length;
    const unitsSavedByTransfers = proposals.reduce((sum, p) => sum + p.expiryUnitsSaved, 0);
    return { criticalCount, totalWastageUnits, potentialSavingsUsd, activeProposals, unitsSavedByTransfers };
  }, [predictions, expiryRisks, proposals]);

  return { predictions, expiryRisks, proposals, procurementPlan, kpis };
}
