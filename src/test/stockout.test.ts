// ============================================================
// src/test/stockout.test.ts
// Tier 1: Pure algorithmic compute tests (stockout, expiry, procurement, bounds)
// ============================================================
import { describe, it, expect } from 'vitest';
import {
  classifyExpirySeverity,
  classifyStockoutRisk,
  computeProcurementPlan,
  computeProjectedWastage,
  computeReorderPoint,
  computeTrendMultiplier,
  determineExpiryAction,
  predictRecordStockout,
} from '@/lib/supplyCompute';
import { DEFAULT_FACILITIES, DEFAULT_MEDICINES } from '@/lib/constants';
import { RiskLevel, type InventoryRecord } from '@/types';

describe('Stockout Prediction Engine', () => {
  it('predicts Facility A runs out of Medicine X in 4 days on baseline numbers', () => {
    const rec: InventoryRecord = {
      recordId: 'REC-A-X',
      facilityId: 'FAC-A',
      medicineId: 'MED-X',
      stockUnits: 5,
      dailyConsumption: 1.25,
      consumptionHistory: [1.25, 1.25, 1.25, 1.25],
      daysUntilExpiry: 45,
      batchCode: 'CX-104A',
    };
    const prediction = predictRecordStockout(rec, 'Facility A', 'Medicine X');
    expect(prediction.daysUntilStockout).toBe(4);
    expect(prediction.riskLevel).toBe(RiskLevel.Critical);
    expect(prediction.isAtRisk).toBe(true);
  });

  it('classifies stockout risk boundaries accurately', () => {
    expect(classifyStockoutRisk(0)).toBe(RiskLevel.Critical);
    expect(classifyStockoutRisk(4)).toBe(RiskLevel.Critical);
    expect(classifyStockoutRisk(7)).toBe(RiskLevel.High);
    expect(classifyStockoutRisk(14)).toBe(RiskLevel.Moderate);
    expect(classifyStockoutRisk(25)).toBe(RiskLevel.Healthy);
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
        {
          recordId: 'X', facilityId: 'A', medicineId: 'M',
          stockUnits: -5, dailyConsumption: 1, consumptionHistory: [1], daysUntilExpiry: 10, batchCode: 'B1',
        },
        'A',
        'M'
      )
    ).toThrow(RangeError);
  });
});

describe('Expiry & Procurement Engines', () => {
  it('detects Facility B Medicine X units expiring before consumption', () => {
    // 100 units, 2/day burn, 18 days until expiry => 36 consumed, 64 wasted
    const wastage = computeProjectedWastage(100, 2, 18);
    expect(wastage).toBe(64);
    expect(determineExpiryAction(wastage, 18)).toBe('PRIORITY_TRANSFER');
  });

  it('returns 0 wastage when stock is fully consumed before expiry', () => {
    expect(computeProjectedWastage(20, 2, 20)).toBe(0);
    expect(determineExpiryAction(0, 40)).toBe('MONITOR');
  });

  it('computes reorder point accounting for lead time and safety buffer', () => {
    expect(computeReorderPoint(2, 7, 14)).toBe(42);
  });

  it('classifies FEFO_ROTATION and High/Moderate expiry severity accurately', () => {
    expect(determineExpiryAction(5, 18)).toBe('FEFO_ROTATION');
    expect(classifyExpirySeverity(5, 18)).toBe(RiskLevel.High);
    expect(classifyExpirySeverity(5, 25)).toBe(RiskLevel.Moderate);
  });

  it('defers external procurement when existing stock satisfies lead time + safety buffer', () => {
    const plan = computeProcurementPlan(
      [{
        recordId: 'R1', facilityId: 'FAC-A', medicineId: 'MED-X',
        stockUnits: 90, dailyConsumption: 2, consumptionHistory: [2, 2], daysUntilExpiry: 90, batchCode: 'B1',
      }],
      DEFAULT_FACILITIES,
      DEFAULT_MEDICINES,
      []
    );
    expect(plan[0]?.recommendedOrderUnits).toBe(0);
    expect(plan[0]?.reason).toMatch(/satisfies/i);
  });
});
