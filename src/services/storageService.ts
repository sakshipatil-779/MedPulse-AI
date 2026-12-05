// ============================================================
// src/services/storageService.ts
// Offline-first browser persistence with defensive safeParse<T>
// Per CODE_QUALITY.md §5: never rely on bare JSON.parse
// ============================================================
import type { InventoryRecord, ScenarioId, SupportedLanguage } from '@/types';

const STORAGE_KEYS = {
  RECORDS: 'medpulse_inventory_records_v1',
  SCENARIO: 'medpulse_scenario_v1',
  APPROVED: 'medpulse_approved_proposals_v1',
  LANGUAGE: 'medpulse_language_v1',
} as const;

export function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadStoredRecords(fallback: InventoryRecord[]): InventoryRecord[] {
  if (typeof window === 'undefined') return fallback;
  const parsed = safeParse<InventoryRecord[]>(window.localStorage.getItem(STORAGE_KEYS.RECORDS), fallback);
  return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
}

export function saveStoredRecords(records: InventoryRecord[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
}

export function loadStoredScenario(fallback: ScenarioId): ScenarioId {
  if (typeof window === 'undefined') return fallback;
  return safeParse<ScenarioId>(window.localStorage.getItem(STORAGE_KEYS.SCENARIO), fallback);
}

export function saveStoredScenario(scenarioId: ScenarioId): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS.SCENARIO, JSON.stringify(scenarioId));
}

export function loadStoredLanguage(fallback: SupportedLanguage): SupportedLanguage {
  if (typeof window === 'undefined') return fallback;
  return safeParse<SupportedLanguage>(window.localStorage.getItem(STORAGE_KEYS.LANGUAGE), fallback);
}

export function saveStoredLanguage(lang: SupportedLanguage): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS.LANGUAGE, JSON.stringify(lang));
}
