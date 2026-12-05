// ============================================================
// src/lib/compute/procurementEngine.ts
// Intelligent Procurement Planning: trend burn, expected demand & lead times
// ============================================================
import {
  RiskLevel,
  type Facility,
  type InventoryRecord,
  type MedicineSpec,
  type ProcurementRecommendation,
  type TransferProposal,
} from '@/types';
import { roundToTwoDecimals } from './asserts';
import { classifyStockoutRisk, computeTrendMultiplier } from './stockoutEngine';

/** Computes trend-adjusted Reorder Point covering lead time + safety buffer days. */
export function computeReorderPoint(dailyConsumption: number, leadTimeDays: number, safetyBufferDays: number): number {
  return Math.ceil(dailyConsumption * (leadTimeDays + safetyBufferDays));
}

function sumNetInbound(rec: InventoryRecord, proposals: TransferProposal[]): number {
  const active = proposals.filter((p) => p.status !== 'rejected' && p.medicineId === rec.medicineId);
  const inbound = active.filter((p) => p.toFacilityId === rec.facilityId).reduce((s, p) => s + p.transferUnits, 0);
  const outbound = active.filter((p) => p.fromFacilityId === rec.facilityId).reduce((s, p) => s + p.transferUnits, 0);
  return inbound - outbound;
}

function buildProcurementReason(netInbound: number, effectiveStock: number, rop: number, leadTimeDays: number): string {
  if (effectiveStock >= rop) {
    return netInbound > 0
      ? `Covered by incoming redistribution (+${netInbound}u); defer external procurement.`
      : `Post-transfer stock meets ${leadTimeDays}d lead-time + safety buffer.`;
  }
  return `Effective stock (${effectiveStock}u) is below ${rop}u ROP for ${leadTimeDays}d supplier lead time.`;
}

function evaluateSingleOrder(
  rec: InventoryRecord,
  med: MedicineSpec,
  facilityName: string,
  proposals: TransferProposal[]
): ProcurementRecommendation {
  const effectiveBurn = roundToTwoDecimals(rec.dailyConsumption * computeTrendMultiplier(rec.consumptionHistory, rec.dailyConsumption));
  const netInbound = sumNetInbound(rec, proposals);
  const effectiveStock = Math.max(0, rec.stockUnits + netInbound);
  const rop = computeReorderPoint(effectiveBurn, med.leadTimeDays, med.safetyBufferDays);
  const expectedDemand = Math.ceil(effectiveBurn * 30);
  const orderQty = effectiveStock < rop ? Math.max(0, Math.ceil(effectiveBurn * (med.leadTimeDays + med.safetyBufferDays + 14)) - effectiveStock) : 0;
  const orderByDays = Math.max(0, Math.floor(effectiveStock / effectiveBurn - med.leadTimeDays));
  return {
    medicineId: med.medicineId, medicineName: med.name, facilityId: rec.facilityId, facilityName,
    currentStock: rec.stockUnits, effectiveDailyBurn: effectiveBurn, expectedDemandUnits: expectedDemand,
    netInboundUnits: netInbound, effectiveStockAfterTransfers: effectiveStock, reorderPointUnits: rop,
    recommendedOrderUnits: orderQty, recommendedOrderByDays: orderByDays,
    estimatedCostUsd: roundToTwoDecimals(orderQty * med.unitCostUsd),
    leadTimeDays: med.leadTimeDays, urgency: orderQty === 0 ? RiskLevel.Healthy : classifyStockoutRisk(effectiveStock / effectiveBurn),
    reason: buildProcurementReason(netInbound, effectiveStock, rop, med.leadTimeDays),
  };
}

/** Generates supplier purchase recommendations net of active redistribution transfers. */
export function computeProcurementPlan(
  records: InventoryRecord[],
  facilities: Facility[],
  medicines: MedicineSpec[],
  proposals: TransferProposal[]
): ProcurementRecommendation[] {
  const facMap = new Map(facilities.map((f) => [f.facilityId, f.name]));
  const medMap = new Map(medicines.map((m) => [m.medicineId, m]));
  return records
    .flatMap((rec) => {
      const med = medMap.get(rec.medicineId);
      return med ? [evaluateSingleOrder(rec, med, facMap.get(rec.facilityId) ?? rec.facilityId, proposals)] : [];
    })
    .sort((a, b) => b.recommendedOrderUnits - a.recommendedOrderUnits);
}
