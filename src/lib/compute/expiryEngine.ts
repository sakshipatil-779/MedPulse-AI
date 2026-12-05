// ============================================================
// src/lib/compute/expiryEngine.ts
// Medicine Expiry Intelligence: wastage projection & FEFO actions
// Pure deterministic compute with zero DOM/React dependencies
// ============================================================
import {
  RiskLevel,
  type ExpiryAction,
  type ExpiryRiskAssessment,
  type Facility,
  type InventoryRecord,
  type MedicineSpec,
} from '@/types';
import { assertNonNegativeFinite, assertPositiveFinite, roundToTwoDecimals } from './asserts';

export function computeProjectedWastage(stockUnits: number, dailyConsumption: number, daysUntilExpiry: number): number {
  const stock = assertNonNegativeFinite(stockUnits, 'stockUnits');
  const burn = assertPositiveFinite(dailyConsumption, 'dailyConsumption');
  const expiryDays = assertNonNegativeFinite(daysUntilExpiry, 'daysUntilExpiry');
  const consumedBeforeExpiry = Math.floor(burn * expiryDays);
  return Math.max(0, stock - consumedBeforeExpiry);
}

export function classifyExpirySeverity(wastageUnits: number, daysUntilExpiry: number): RiskLevel {
  if (wastageUnits === 0 && daysUntilExpiry > 21) return RiskLevel.Healthy;
  if (wastageUnits >= 30 || daysUntilExpiry <= 10) return RiskLevel.Critical;
  if (wastageUnits >= 10 || daysUntilExpiry <= 20) return RiskLevel.High;
  if (wastageUnits > 0 || daysUntilExpiry <= 30) return RiskLevel.Moderate;
  return RiskLevel.Healthy;
}

export function determineExpiryAction(wastageUnits: number, daysUntilExpiry: number): ExpiryAction {
  if (wastageUnits >= 10) return 'PRIORITY_TRANSFER';
  if (wastageUnits > 0 || daysUntilExpiry <= 25) return 'FEFO_ROTATION';
  return 'MONITOR';
}

export function assessRecordExpiry(
  record: InventoryRecord,
  facilityName: string,
  medicine: MedicineSpec
): ExpiryRiskAssessment {
  const wastage = computeProjectedWastage(record.stockUnits, record.dailyConsumption, record.daysUntilExpiry);
  const consumed = Math.min(record.stockUnits, Math.floor(record.dailyConsumption * record.daysUntilExpiry));
  return {
    recordId: record.recordId,
    facilityId: record.facilityId,
    facilityName,
    medicineId: record.medicineId,
    medicineName: medicine.name,
    batchCode: record.batchCode,
    stockUnits: record.stockUnits,
    daysUntilExpiry: record.daysUntilExpiry,
    projectedConsumedBeforeExpiry: consumed,
    projectedWastageUnits: wastage,
    estimatedLossUsd: roundToTwoDecimals(wastage * medicine.unitCostUsd),
    recommendedAction: determineExpiryAction(wastage, record.daysUntilExpiry),
    severity: classifyExpirySeverity(wastage, record.daysUntilExpiry),
  };
}

export function computeAllExpiryRisks(
  records: InventoryRecord[],
  facilities: Facility[],
  medicines: MedicineSpec[]
): ExpiryRiskAssessment[] {
  const facMap = new Map(facilities.map((f) => [f.facilityId, f.name]));
  const medMap = new Map(medicines.map((m) => [m.medicineId, m]));
  return records
    .flatMap((r) => {
      const med = medMap.get(r.medicineId);
      if (!med) return [];
      return [assessRecordExpiry(r, facMap.get(r.facilityId) ?? r.facilityId, med)];
    })
    .sort((a, b) => b.projectedWastageUnits - a.projectedWastageUnits || a.daysUntilExpiry - b.daysUntilExpiry);
}
