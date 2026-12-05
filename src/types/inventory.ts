// ============================================================
// src/types/inventory.ts
// Core domain types for facilities, medicines, transport constraints & batches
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
  consumptionHistory: number[];
  daysUntilExpiry: number;
  batchCode: string;
}

export interface TransportConstraints {
  maxDistanceKm: number;
  maxTransitHours: number;
  coldChainFleetAvailable: boolean;
}

export interface ApprovedTransferLog {
  proposalId: string;
  medicineName: string;
  fromFacilityName: string;
  toFacilityName: string;
  transferUnits: number;
  authorizedBy: string;
  approvedAt: string;
}

export type ScenarioId = 'baseline' | 'cold-chain-surge' | 'expiry-wave';

export interface ScenarioPreset {
  id: ScenarioId;
  label: string;
  description: string;
  records: InventoryRecord[];
}
