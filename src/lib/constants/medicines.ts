// ============================================================
// src/lib/constants/medicines.ts
// Essential medicines catalog & realistic 3-facility scenario presets
// Exact baseline matches problem statement Section 4 table
// ============================================================
import type { InventoryRecord, MedicineSpec, ScenarioPreset } from '@/types';

export const DEFAULT_MEDICINES: MedicineSpec[] = [
  {
    medicineId: 'MED-X',
    name: 'Medicine X (Ceftriaxone IV)',
    category: 'Essential Antibiotic',
    requiresColdChain: false,
    unitLabel: 'vials',
    unitCostUsd: 18.5,
    leadTimeDays: 7,
    safetyBufferDays: 14,
  },
  {
    medicineId: 'MED-Y',
    name: 'Medicine Y (Insulin Glargine)',
    category: 'Cold-Chain Endocrine',
    requiresColdChain: true,
    unitLabel: 'pens',
    unitCostUsd: 42.0,
    leadTimeDays: 10,
    safetyBufferDays: 14,
  },
  {
    medicineId: 'MED-Z',
    name: 'Medicine Z (Epinephrine Auto)',
    category: 'Emergency Cardiac',
    requiresColdChain: false,
    unitLabel: 'units',
    unitCostUsd: 65.0,
    leadTimeDays: 5,
    safetyBufferDays: 14,
  },
];

export const BASELINE_RECORDS: InventoryRecord[] = [
  {
    recordId: 'REC-A-X', facilityId: 'FAC-A', medicineId: 'MED-X',
    stockUnits: 5, dailyConsumption: 1.25, consumptionHistory: [1.0, 1.1, 1.2, 1.25, 1.3, 1.3, 1.25],
    daysUntilExpiry: 45, batchCode: 'CX-104A',
  },
  {
    recordId: 'REC-B-X', facilityId: 'FAC-B', medicineId: 'MED-X',
    stockUnits: 100, dailyConsumption: 2.0, consumptionHistory: [2.2, 2.0, 1.9, 2.1, 2.0, 1.9, 2.0],
    daysUntilExpiry: 18, batchCode: 'CX-101B',
  },
  {
    recordId: 'REC-C-X', facilityId: 'FAC-C', medicineId: 'MED-X',
    stockUnits: 20, dailyConsumption: 1.5, consumptionHistory: [1.4, 1.5, 1.5, 1.6, 1.5, 1.5, 1.5],
    daysUntilExpiry: 60, batchCode: 'CX-108C',
  },
  {
    recordId: 'REC-A-Y', facilityId: 'FAC-A', medicineId: 'MED-Y',
    stockUnits: 80, dailyConsumption: 2.0, consumptionHistory: [2.0, 2.1, 1.9, 2.0, 2.0, 2.0, 2.0],
    daysUntilExpiry: 20, batchCode: 'IN-202A',
  },
  {
    recordId: 'REC-B-Y', facilityId: 'FAC-B', medicineId: 'MED-Y',
    stockUnits: 10, dailyConsumption: 2.0, consumptionHistory: [1.6, 1.7, 1.8, 2.0, 2.1, 2.2, 2.3],
    daysUntilExpiry: 42, batchCode: 'IN-209B',
  },
  {
    recordId: 'REC-C-Y', facilityId: 'FAC-C', medicineId: 'MED-Y',
    stockUnits: 15, dailyConsumption: 2.5, consumptionHistory: [2.2, 2.3, 2.4, 2.5, 2.5, 2.6, 2.5],
    daysUntilExpiry: 50, batchCode: 'IN-211C',
  },
  {
    recordId: 'REC-A-Z', facilityId: 'FAC-A', medicineId: 'MED-Z',
    stockUnits: 20, dailyConsumption: 2.0, consumptionHistory: [1.8, 1.9, 2.0, 2.0, 2.1, 2.0, 2.0],
    daysUntilExpiry: 75, batchCode: 'EP-305A',
  },
  {
    recordId: 'REC-B-Z', facilityId: 'FAC-B', medicineId: 'MED-Z',
    stockUnits: 15, dailyConsumption: 3.0, consumptionHistory: [2.5, 2.6, 2.8, 3.0, 3.1, 3.2, 3.3],
    daysUntilExpiry: 65, batchCode: 'EP-308B',
  },
  {
    recordId: 'REC-C-Z', facilityId: 'FAC-C', medicineId: 'MED-Z',
    stockUnits: 120, dailyConsumption: 2.0, consumptionHistory: [2.1, 2.0, 2.0, 1.9, 2.0, 2.0, 2.0],
    daysUntilExpiry: 25, batchCode: 'EP-301C',
  },
];

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'baseline',
    label: 'Baseline 3-Facility Network',
    description: 'Realistic baseline: Facility A faces Medicine X stockout in 4d while Facility B holds expiring surplus.',
    records: BASELINE_RECORDS,
  },
  {
    id: 'cold-chain-surge',
    label: 'Cold-Chain Demand Surge',
    description: 'Seasonal surge doubles Insulin Glargine burn at Facilities B & C while Facility A holds excess.',
    records: BASELINE_RECORDS.map((r) =>
      r.medicineId === 'MED-Y' && r.facilityId !== 'FAC-A'
        ? { ...r, dailyConsumption: r.dailyConsumption * 1.6, stockUnits: Math.max(4, r.stockUnits - 4) }
        : r
    ),
  },
  {
    id: 'expiry-wave',
    label: 'Imminent Expiry Wave',
    description: 'Accelerated shelf-life window (<12 days) across surplus batches requiring rapid FEFO redistribution.',
    records: BASELINE_RECORDS.map((r) =>
      r.stockUnits >= 80 ? { ...r, daysUntilExpiry: 11 } : r
    ),
  },
];
