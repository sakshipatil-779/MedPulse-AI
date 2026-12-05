// ============================================================
// src/lib/compute/stockoutEngine.ts
// Predictive Stockout Intelligence: trend-weighted burn & runway
// Pure deterministic compute with zero DOM/React dependencies
// ============================================================
import { RiskLevel, type Facility, type InventoryRecord, type MedicineSpec, type StockoutPrediction } from '@/types';
import { assertNonNegativeFinite, assertPositiveFinite, roundToOneDecimal, roundToTwoDecimals } from './asserts';

export function computeTrendMultiplier(history: number[], baselineBurn: number): number {
  assertPositiveFinite(baselineBurn, 'baselineBurn');
  if (history.length < 2) return 1;
  const splitIdx = Math.floor(history.length / 2);
  const older = history.slice(0, splitIdx);
  const recent = history.slice(splitIdx);
  const olderAvg = older.reduce((sum, v) => sum + assertNonNegativeFinite(v, 'history'), 0) / older.length;
  const recentAvg = recent.reduce((sum, v) => sum + assertNonNegativeFinite(v, 'history'), 0) / recent.length;
  if (olderAvg <= 0) return 1;
  const rawRatio = recentAvg / olderAvg;
  return roundToTwoDecimals(Math.min(1.5, Math.max(0.75, rawRatio)));
}

export function classifyStockoutRisk(daysUntilStockout: number): RiskLevel {
  assertNonNegativeFinite(daysUntilStockout, 'daysUntilStockout');
  if (daysUntilStockout <= 4) return RiskLevel.Critical;
  if (daysUntilStockout <= 7) return RiskLevel.High;
  if (daysUntilStockout <= 14) return RiskLevel.Moderate;
  return RiskLevel.Healthy;
}

export function predictRecordStockout(
  record: InventoryRecord,
  facilityName: string,
  medicineName: string
): StockoutPrediction {
  const stock = assertNonNegativeFinite(record.stockUnits, 'stockUnits');
  const burn = assertPositiveFinite(record.dailyConsumption, 'dailyConsumption');
  const trendMultiplier = computeTrendMultiplier(record.consumptionHistory, burn);
  const effectiveDailyBurn = roundToTwoDecimals(burn * trendMultiplier);
  const daysUntilStockout = stock === 0 ? 0 : roundToOneDecimal(stock / effectiveDailyBurn);
  const riskLevel = classifyStockoutRisk(daysUntilStockout);
  return {
    recordId: record.recordId,
    facilityId: record.facilityId,
    facilityName,
    medicineId: record.medicineId,
    medicineName,
    stockUnits: stock,
    effectiveDailyBurn,
    trendMultiplier,
    daysUntilStockout,
    riskLevel,
    isAtRisk: riskLevel === RiskLevel.Critical || riskLevel === RiskLevel.High,
  };
}

export function computeAllStockoutPredictions(
  records: InventoryRecord[],
  facilities: Facility[],
  medicines: MedicineSpec[]
): StockoutPrediction[] {
  const facMap = new Map(facilities.map((f) => [f.facilityId, f.name]));
  const medMap = new Map(medicines.map((m) => [m.medicineId, m.name]));
  return records
    .map((r) => predictRecordStockout(r, facMap.get(r.facilityId) ?? r.facilityId, medMap.get(r.medicineId) ?? r.medicineId))
    .sort((a, b) => a.daysUntilStockout - b.daysUntilStockout);
}
