// ============================================================
// src/lib/compute/stockoutEngine.ts
// Predictive Stockout Intelligence: trend burn, runway, date & confidence
// ============================================================
import { RiskLevel, type Facility, type InventoryRecord, type MedicineSpec, type StockoutPrediction } from '@/types';
import { assertNonNegativeFinite, assertPositiveFinite, roundToOneDecimal, roundToTwoDecimals } from './asserts';

/** Computes bounded trend acceleration multiplier (0.75x–1.50x) from recent history. */
export function computeTrendMultiplier(history: number[], baselineBurn: number): number {
  assertPositiveFinite(baselineBurn, 'baselineBurn');
  if (history.length < 2) return 1;
  const splitIdx = Math.floor(history.length / 2);
  const olderAvg = history.slice(0, splitIdx).reduce((s, v) => s + assertNonNegativeFinite(v, 'history'), 0) / splitIdx;
  const recentSlice = history.slice(splitIdx);
  const recentAvg = recentSlice.reduce((s, v) => s + assertNonNegativeFinite(v, 'history'), 0) / recentSlice.length;
  if (olderAvg <= 0) return 1;
  return roundToTwoDecimals(Math.min(1.5, Math.max(0.75, recentAvg / olderAvg)));
}

/** Estimates forecast confidence percentage (75–98%) from consumption stability. */
export function computeForecastConfidence(history: number[]): number {
  if (history.length < 2) return 82;
  const mean = history.reduce((s, v) => s + v, 0) / history.length;
  if (mean <= 0) return 80;
  const variance = history.reduce((s, v) => s + (v - mean) ** 2, 0) / history.length;
  const cv = Math.sqrt(variance) / mean;
  return Math.round(Math.min(98, Math.max(75, 98 - cv * 40)));
}

/** Projects calendar date (YYYY-MM-DD) when inventory reaches zero. */
export function computePredictedStockoutDate(daysUntilStockout: number, refDate = new Date()): string {
  const target = new Date(refDate.getTime() + Math.round(daysUntilStockout) * 86400000);
  return target.toISOString().slice(0, 10);
}

/** Maps Days-of-Supply runway to semantic risk tier. */
export function classifyStockoutRisk(daysUntilStockout: number): RiskLevel {
  assertNonNegativeFinite(daysUntilStockout, 'daysUntilStockout');
  if (daysUntilStockout <= 4) return RiskLevel.Critical;
  if (daysUntilStockout <= 7) return RiskLevel.High;
  if (daysUntilStockout <= 14) return RiskLevel.Moderate;
  return RiskLevel.Healthy;
}

/** Predicts stockout runway, exact date, and confidence for a single batch record. */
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
    recordId: record.recordId, facilityId: record.facilityId, facilityName,
    medicineId: record.medicineId, medicineName, stockUnits: stock,
    effectiveDailyBurn, trendMultiplier, daysUntilStockout,
    predictedStockoutDate: computePredictedStockoutDate(daysUntilStockout),
    forecastConfidence: computeForecastConfidence(record.consumptionHistory),
    riskLevel, isAtRisk: riskLevel === RiskLevel.Critical || riskLevel === RiskLevel.High,
  };
}

/** Generates sorted network-wide stockout predictions (most urgent first). */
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
