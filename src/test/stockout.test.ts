// ============================================================
// src/test/stockout.test.ts
// Tier 1: Pure algorithmic compute tests (stockout, expiry, procurement, decision)
// ============================================================
import { describe, it, expect } from 'vitest';
import {
  classifyExpirySeverity,
  classifyStockoutRisk,
  computeAllExpiryRisks,
  computeAllStockoutPredictions,
  computeForecastConfidence,
  computePredictedStockoutDate,
  computeProcurementPlan,
  computeProjectedWastage,
  computeReorderPoint,
  computeTrendMultiplier,
  determineExpiryAction,
  predictRecordStockout,
  synthesizeLocalDecisionBriefing,
} from '@/lib/supplyCompute';
import { BASELINE_RECORDS, DEFAULT_FACILITIES, DEFAULT_MEDICINES } from '@/lib/constants';
import { RiskLevel, type InventoryRecord } from '@/types';

describe('Stockout Prediction Engine', () => {
  it('predicts Facility A runs out of Medicine X in 4 days with calendar date & confidence', () => {
    const rec: InventoryRecord = {
      recordId: 'REC-A-X', facilityId: 'FAC-A', medicineId: 'MED-X',
      stockUnits: 5, dailyConsumption: 1.25, consumptionHistory: [1.25, 1.25, 1.25, 1.25],
      daysUntilExpiry: 45, batchCode: 'CX-104A',
    };
    const prediction = predictRecordStockout(rec, 'Facility A', 'Medicine X');
    expect(prediction.daysUntilStockout).toBe(4);
    expect(prediction.riskLevel).toBe(RiskLevel.Critical);
    expect(prediction.isAtRisk).toBe(true);
    expect(prediction.predictedStockoutDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(prediction.forecastConfidence).toBe(98);
  });

  it('classifies stockout risk boundaries and dates accurately', () => {
    expect(classifyStockoutRisk(0)).toBe(RiskLevel.Critical);
    expect(classifyStockoutRisk(4)).toBe(RiskLevel.Critical);
    expect(classifyStockoutRisk(7)).toBe(RiskLevel.High);
    expect(classifyStockoutRisk(14)).toBe(RiskLevel.Moderate);
    expect(classifyStockoutRisk(25)).toBe(RiskLevel.Healthy);
    expect(computePredictedStockoutDate(4, new Date('2026-12-05T00:00:00Z'))).toBe('2026-12-09');
    expect(computeForecastConfidence([1, 10])).toBeGreaterThanOrEqual(75);
  });

  it('clamps trend multiplier between 0.75 and 1.50', () => {
    expect(computeTrendMultiplier([1, 1, 10, 10], 2)).toBe(1.5);
    expect(computeTrendMultiplier([10, 10, 1, 1], 2)).toBe(0.75);
    expect(computeTrendMultiplier([2], 2)).toBe(1);
  });

  it('throws RangeError on negative stock or non-positive burn rate', () => {
    expect(() => classifyStockoutRisk(-1)).toThrow(RangeError);
    expect(() => computeTrendMultiplier([1, 2], 0)).toThrow(RangeError);
    expect(() =>
      predictRecordStockout(
        { recordId: 'X', facilityId: 'A', medicineId: 'M', stockUnits: -5, dailyConsumption: 1, consumptionHistory: [1], daysUntilExpiry: 10, batchCode: 'B1' },
        'A', 'M'
      )
    ).toThrow(RangeError);
  });
});

describe('Expiry, Procurement & Decision Synthesis Engines', () => {
  it('detects Facility B Medicine X units expiring before consumption', () => {
    const wastage = computeProjectedWastage(100, 2, 18);
    expect(wastage).toBe(64);
    expect(determineExpiryAction(wastage, 18)).toBe('PRIORITY_TRANSFER');
    expect(determineExpiryAction(5, 18)).toBe('FEFO_ROTATION');
    expect(classifyExpirySeverity(5, 18)).toBe(RiskLevel.High);
    expect(classifyExpirySeverity(5, 25)).toBe(RiskLevel.Moderate);
  });

  it('computes trend-adjusted reorder point & defers procurement when stocked', () => {
    expect(computeReorderPoint(2, 7, 14)).toBe(42);
    const plan = computeProcurementPlan(
      [{ recordId: 'R1', facilityId: 'FAC-A', medicineId: 'MED-X', stockUnits: 90, dailyConsumption: 2, consumptionHistory: [2, 2], daysUntilExpiry: 90, batchCode: 'B1' }],
      DEFAULT_FACILITIES, DEFAULT_MEDICINES, []
    );
    expect(plan[0]?.recommendedOrderUnits).toBe(0);
    expect(plan[0]?.expectedDemandUnits).toBe(60);
  });

  it('synthesizes explainable baseline decision intelligence in English and Arabic', () => {
    const predictions = computeAllStockoutPredictions(BASELINE_RECORDS, DEFAULT_FACILITIES, DEFAULT_MEDICINES);
    const expiryRisks = computeAllExpiryRisks(BASELINE_RECORDS, DEFAULT_FACILITIES, DEFAULT_MEDICINES);
    const brief = synthesizeLocalDecisionBriefing({ language: 'ar', predictions, expiryRisks, proposals: [], procurementPlan: [] });
    expect(brief.headline).toContain('تنبيه إمداد');
    expect(brief.affectedFacilities.length).toBeGreaterThan(0);
  });
});
