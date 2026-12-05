// ============================================================
// src/lib/compute/procurementEngine.ts
// Intelligent Procurement Planning: net-of-transfer ROP & order sizing
// Pure deterministic compute with zero DOM/React dependencies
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
import { classifyStockoutRisk } from './stockoutEngine';

export function computeReorderPoint(dailyConsumption: number, leadTimeDays: number, safetyBufferDays: number): number {
  return Math.ceil(dailyConsumption * (leadTimeDays + safetyBufferDays));
}

function buildProcurementReason(netInbound: number, effectiveStock: number, rop: number, leadTimeDays: number): string {
  if (effectiveStock >= rop) {
    return netInbound > 0
      ? `Covered by incoming redistribution (+${netInbound} units); defer external procurement.`
      : `Current stock satisfies ${leadTimeDays}-day lead-time + safety buffer.`;
  }
  return `Post-transfer stock (${effectiveStock}u) sits below ${rop}u reorder point for ${leadTimeDays}d supplier lead time.`;
}

function evaluateSingleOrder(
  rec: InventoryRecord,
  med: MedicineSpec,
  facilityName: string,
  proposals: TransferProposal[]
): ProcurementRecommendation {
  const inbound = proposals
    .filter((p) => p.status !== 'rejected' && p.toFacilityId === rec.facilityId && p.medicineId === rec.medicineId)
    .reduce((sum, p) => sum + p.transferUnits, 0);
  const outbound = proposals
    .filter((p) => p.status !== 'rejected' && p.fromFacilityId === rec.facilityId && p.medicineId === rec.medicineId)
    .reduce((sum, p) => sum + p.transferUnits, 0);
  const netInbound = inbound - outbound;
  const effectiveStock = Math.max(0, rec.stockUnits + netInbound);
  const rop = computeReorderPoint(rec.dailyConsumption, med.leadTimeDays, med.safetyBufferDays);
  const targetCover = Math.ceil(rec.dailyConsumption * (med.leadTimeDays + med.safetyBufferDays + 14));
  const orderQty = effectiveStock < rop ? Math.max(0, targetCover - effectiveStock) : 0;
  const urgency = orderQty === 0 ? RiskLevel.Healthy : classifyStockoutRisk(effectiveStock / rec.dailyConsumption);
  return {
    medicineId: med.medicineId,
    medicineName: med.name,
    facilityId: rec.facilityId,
    facilityName,
    currentStock: rec.stockUnits,
    netInboundUnits: netInbound,
    effectiveStockAfterTransfers: effectiveStock,
    reorderPointUnits: rop,
    recommendedOrderUnits: orderQty,
    estimatedCostUsd: roundToTwoDecimals(orderQty * med.unitCostUsd),
    leadTimeDays: med.leadTimeDays,
    urgency,
    reason: buildProcurementReason(netInbound, effectiveStock, rop, med.leadTimeDays),
  };
}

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
