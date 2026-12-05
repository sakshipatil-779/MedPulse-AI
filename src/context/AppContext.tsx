// ============================================================
// src/context/AppContext.tsx
// Global supply-network state provider with offline-first persistence
// ============================================================
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { BASELINE_RECORDS, DEFAULT_FACILITIES, DEFAULT_MEDICINES, SCENARIO_PRESETS } from '@/lib/constants';
import {
  loadStoredLanguage,
  loadStoredRecords,
  loadStoredScenario,
  saveStoredLanguage,
  saveStoredRecords,
  saveStoredScenario,
} from '@/services/storageService';
import { TabId, type InventoryRecord, type ScenarioId, type SupportedLanguage } from '@/types';
import type { AppContextValue } from './types';

const AppContext = createContext<AppContextValue | null>(null);

export function AppContextProvider({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState<TabId>(TabId.Dashboard);
  const [language, setLangState] = useState<SupportedLanguage>(() => loadStoredLanguage('en'));
  const [scenarioId, setScenarioId] = useState<ScenarioId>(() => loadStoredScenario('baseline'));
  const [records, setRecords] = useState<InventoryRecord[]>(() => loadStoredRecords(BASELINE_RECORDS));
  const [approvedProposalIds, setApprovedProposalIds] = useState<string[]>([]);
  const [rejectedProposalIds, setRejectedProposalIds] = useState<string[]>([]);
  const [dismissedAlert, setDismissedAlert] = useState(false);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLangState(lang);
    saveStoredLanguage(lang);
  }, []);

  const selectScenario = useCallback((id: ScenarioId) => {
    const preset = SCENARIO_PRESETS.find((p) => p.id === id) ?? SCENARIO_PRESETS[0];
    setScenarioId(preset.id);
    setRecords(preset.records);
    setApprovedProposalIds([]);
    setRejectedProposalIds([]);
    setDismissedAlert(false);
    saveStoredScenario(preset.id);
    saveStoredRecords(preset.records);
  }, []);

  const updateRecord = useCallback(
    (recordId: string, patch: Partial<Pick<InventoryRecord, 'stockUnits' | 'dailyConsumption' | 'daysUntilExpiry'>>) => {
      setRecords((prev) => {
        const next = prev.map((r) => (r.recordId === recordId ? { ...r, ...patch } : r));
        saveStoredRecords(next);
        return next;
      });
    },
    []
  );

  const executeTransfer = useCallback(
    (fromFacilityId: string, toFacilityId: string, medicineId: string, units: number, proposalId: string) => {
      setRecords((prev) => {
        const next = prev.map((r) => {
          if (r.facilityId === fromFacilityId && r.medicineId === medicineId) {
            return { ...r, stockUnits: Math.max(0, r.stockUnits - units) };
          }
          if (r.facilityId === toFacilityId && r.medicineId === medicineId) {
            return { ...r, stockUnits: r.stockUnits + units };
          }
          return r;
        });
        saveStoredRecords(next);
        return next;
      });
      setApprovedProposalIds((prev) => (prev.includes(proposalId) ? prev : [...prev, proposalId]));
    },
    []
  );

  const rejectProposal = useCallback((proposalId: string) => {
    setRejectedProposalIds((prev) => (prev.includes(proposalId) ? prev : [...prev, proposalId]));
  }, []);

  const resetSimulation = useCallback(() => {
    selectScenario('baseline');
  }, [selectScenario]);

  const dismissAlert = useCallback(() => {
    setDismissedAlert(true);
  }, []);

  return (
    <AppContext.Provider
      value={{
        activeTab, setActiveTab, language, setLanguage, scenarioId, selectScenario,
        facilities: DEFAULT_FACILITIES, medicines: DEFAULT_MEDICINES, records,
        updateRecord, executeTransfer, approvedProposalIds, rejectedProposalIds,
        rejectProposal, resetSimulation, dismissedAlert, dismissAlert,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppContextProvider');
  return ctx;
}
