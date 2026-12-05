// ============================================================
// src/services/storageService.ts
// Offline-first persistence with safeParse<T> & structural guards
// ============================================================
import type { InventoryRecord, ScenarioId, SupportedLanguage } from '@/types';

const STORAGE_KEYS = {
  RECORDS: 'medpulse_inventory_records_v1',
  SCENARIO: 'medpulse_scenario_v1',
  LANGUAGE: 'medpulse_language_v1',
} as const;

const VALID_SCENARIOS = new Set<ScenarioId>(['baseline', 'cold-chain-surge', 'expiry-wave']);
const VALID_LANGS = new Set<SupportedLanguage>(['en', 'ar', 'es', 'fr', 'hi']);

/** Parses JSON safely without throwing on corrupted browser storage. */
export function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function isValidRecord(item: unknown): item is InventoryRecord {
  if (typeof item !== 'object' || item === null) return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.recordId === 'string' &&
    typeof r.facilityId === 'string' &&
    typeof r.medicineId === 'string' &&
    typeof r.stockUnits === 'number' && Number.isFinite(r.stockUnits) && r.stockUnits >= 0 &&
    typeof r.dailyConsumption === 'number' && Number.isFinite(r.dailyConsumption) && r.dailyConsumption > 0 &&
    typeof r.daysUntilExpiry === 'number' && Number.isFinite(r.daysUntilExpiry) && r.daysUntilExpiry >= 0
  );
}

/** Loads and validates persisted inventory records or returns baseline fallback. */
export function loadStoredRecords(fallback: InventoryRecord[]): InventoryRecord[] {
  if (typeof window === 'undefined') return fallback;
  const parsed = safeParse<unknown>(window.localStorage.getItem(STORAGE_KEYS.RECORDS), fallback);
  return Array.isArray(parsed) && parsed.length > 0 && parsed.every(isValidRecord) ? parsed : fallback;
}

export function saveStoredRecords(records: InventoryRecord[]): void {
  if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
}

export function loadStoredScenario(fallback: ScenarioId): ScenarioId {
  if (typeof window === 'undefined') return fallback;
  const val = safeParse<ScenarioId>(window.localStorage.getItem(STORAGE_KEYS.SCENARIO), fallback);
  return VALID_SCENARIOS.has(val) ? val : fallback;
}

export function saveStoredScenario(scenarioId: ScenarioId): void {
  if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEYS.SCENARIO, JSON.stringify(scenarioId));
}

export function loadStoredLanguage(fallback: SupportedLanguage): SupportedLanguage {
  if (typeof window === 'undefined') return fallback;
  const val = safeParse<SupportedLanguage>(window.localStorage.getItem(STORAGE_KEYS.LANGUAGE), fallback);
  return VALID_LANGS.has(val) ? val : fallback;
}

export function saveStoredLanguage(lang: SupportedLanguage): void {
  if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEYS.LANGUAGE, JSON.stringify(lang));
}
