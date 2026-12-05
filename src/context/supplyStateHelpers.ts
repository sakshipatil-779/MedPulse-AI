// ============================================================
// src/context/supplyStateHelpers.ts
// Pure state helpers and custom persistence hooks for AppContext
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import { BASELINE_RECORDS, SCENARIO_PRESETS, SUPPORTED_LANGUAGES } from '@/lib/constants';
import { DEFAULT_TRANSPORT_CONSTRAINTS } from '@/lib/supplyCompute';
import {
  loadStoredLanguage,
  loadStoredRecords,
  loadStoredScenario,
  saveStoredLanguage,
  saveStoredRecords,
  saveStoredScenario,
} from '@/services/storageService';
import type {
  ApprovedTransferLog,
  InventoryRecord,
  ScenarioId,
  SupportedLanguage,
  TransferProposal,
  TransportConstraints,
} from '@/types';

export function applyTransferToRecords(records: InventoryRecord[], proposal: TransferProposal): InventoryRecord[] {
  return records.map((r) => {
    if (r.facilityId === proposal.fromFacilityId && r.medicineId === proposal.medicineId) {
      return { ...r, stockUnits: Math.max(0, r.stockUnits - proposal.transferUnits) };
    }
    if (r.facilityId === proposal.toFacilityId && r.medicineId === proposal.medicineId) {
      return { ...r, stockUnits: r.stockUnits + proposal.transferUnits };
    }
    return r;
  });
}

export function createAuditEntry(proposal: TransferProposal, authorizingRole: string): ApprovedTransferLog {
  return {
    proposalId: proposal.proposalId,
    medicineName: proposal.medicineName,
    fromFacilityName: proposal.fromFacilityName,
    toFacilityName: proposal.toFacilityName,
    transferUnits: proposal.transferUnits,
    authorizedBy: authorizingRole,
    approvedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export function useLanguagePreference() {
  const [language, setLangState] = useState<SupportedLanguage>(() => loadStoredLanguage('en'));
  useEffect(() => {
    const meta = SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0];
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
  }, [language]);
  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLangState(lang);
    saveStoredLanguage(lang);
  }, []);
  return { language, setLanguage };
}

export function useSimulationRecords() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>(() => loadStoredScenario('baseline'));
  const [records, setRecords] = useState<InventoryRecord[]>(() => loadStoredRecords(BASELINE_RECORDS));
  const [constraints, setConstraints] = useState<TransportConstraints>(DEFAULT_TRANSPORT_CONSTRAINTS);
  const resetToPreset = useCallback((id: ScenarioId) => {
    const preset = SCENARIO_PRESETS.find((p) => p.id === id) ?? SCENARIO_PRESETS[0];
    setScenarioId(preset.id);
    setRecords(preset.records);
    saveStoredScenario(preset.id);
    saveStoredRecords(preset.records);
  }, []);
  return { scenarioId, records, setRecords, constraints, setConstraints, resetToPreset };
}
