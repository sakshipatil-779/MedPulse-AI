// ============================================================
// src/types/inventory.ts
// Core domain types for facilities, medicines, and batch inventory
// Per CODE_QUALITY.md: strict typing, zero `any`, <= 200 lines
// ============================================================

export enum TabId {
  Dashboard = 'dashboard',
  Expiry = 'expiry',
  Redistribution = 'redistribution',
  Procurement = 'procurement',
  Intelligence = 'intelligence',
}

export enum RiskLevel {
  Critical = 'critical',
  High = 'high',
  Moderate = 'moderate',
  Healthy = 'healthy',
}

export type SupportedLanguage = 'en' | 'ar' | 'es' | 'fr' | 'hi';

export interface Facility {
  facilityId: string;
  name: string;
  shortCode: 'A' | 'B' | 'C';
  region: string;
  coldChainCapable: boolean;
  coordinates: { x: number; y: number };
  distancesKm: Record<string, number>;
}

export interface MedicineSpec {
  medicineId: string;
  name: string;
  category: string;
  requiresColdChain: boolean;
  unitLabel: string;
  unitCostUsd: number;
  leadTimeDays: number;
  safetyBufferDays: number;
}

export interface InventoryRecord {
  recordId: string;
  facilityId: string;
  medicineId: string;
  stockUnits: number;
  dailyConsumption: number;
  /** Recent 7-day daily burn history used for trend acceleration & sparklines */
  consumptionHistory: number[];
  /** Days remaining until earliest batch expires */
  daysUntilExpiry: number;
  batchCode: string;
}

export type ScenarioId = 'baseline' | 'cold-chain-surge' | 'expiry-wave';

export interface ScenarioPreset {
  id: ScenarioId;
  label: string;
  description: string;
  records: InventoryRecord[];
}
