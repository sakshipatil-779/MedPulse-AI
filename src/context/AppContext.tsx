// ============================================================
// src/context/AppContext.tsx
// Global supply-network state provider (<= 25 lines per function)
// ============================================================
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { DEFAULT_FACILITIES, DEFAULT_MEDICINES } from '@/lib/constants';
import { saveStoredRecords } from '@/services/storageService';
import { TabId, type ApprovedTransferLog, type InventoryRecord, type ScenarioId, type TransferProposal, type TransportConstraints } from '@/types';
import { applyTransferToRecords, createAuditEntry, useLanguagePreference, useSimulationRecords } from './supplyStateHelpers';
import type { AppContextValue } from './types';

const AppContext = createContext<AppContextValue | null>(null);

function useProposalActions(
  setRecords: React.Dispatch<React.SetStateAction<InventoryRecord[]>>,
  authorizingRole: string
) {
  const [approvedIds, setApprovedIds] = useState<string[]>([]);
  const [rejectedIds, setRejectedIds] = useState<string[]>([]);
  const [auditLog, setAuditLog] = useState<ApprovedTransferLog[]>([]);
  const executeTransfer = useCallback((proposal: TransferProposal) => {
    setRecords((prev) => { const next = applyTransferToRecords(prev, proposal); saveStoredRecords(next); return next; });
    setApprovedIds((prev) => (prev.includes(proposal.proposalId) ? prev : [...prev, proposal.proposalId]));
    setAuditLog((prev) => [createAuditEntry(proposal, authorizingRole), ...prev]);
  }, [setRecords, authorizingRole]);
  const rejectProposal = useCallback((id: string) => setRejectedIds((p) => (p.includes(id) ? p : [...p, id])), []);
  const clearProposalState = useCallback(() => { setApprovedIds([]); setRejectedIds([]); setAuditLog([]); }, []);
  return { approvedIds, rejectedIds, auditLog, executeTransfer, rejectProposal, clearProposalState };
}

function buildContextValue(
  activeTab: TabId, setActiveTab: (t: TabId) => void,
  lang: ReturnType<typeof useLanguagePreference>, sim: ReturnType<typeof useSimulationRecords>,
  authorizingRole: string, setAuthorizingRole: (r: string) => void,
  actions: ReturnType<typeof useProposalActions>, selectScenario: (id: ScenarioId) => void,
  updateRecord: AppContextValue['updateRecord'], updateTransportConstraints: AppContextValue['updateTransportConstraints'],
  resetSimulation: () => void, dismissedAlert: boolean, dismissAlert: () => void
): AppContextValue {
  return {
    activeTab, setActiveTab, language: lang.language, setLanguage: lang.setLanguage,
    scenarioId: sim.scenarioId, selectScenario, facilities: DEFAULT_FACILITIES, medicines: DEFAULT_MEDICINES,
    records: sim.records, updateRecord, transportConstraints: sim.constraints, updateTransportConstraints,
    authorizingRole, setAuthorizingRole, executeTransfer: actions.executeTransfer,
    approvedProposalIds: actions.approvedIds, rejectedProposalIds: actions.rejectedIds,
    transferAuditLog: actions.auditLog, rejectProposal: actions.rejectProposal, resetSimulation, dismissedAlert, dismissAlert,
  };
}

/** Provides network inventory, constraints, transfer log, and localization state. */
export function AppContextProvider({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState<TabId>(TabId.Dashboard);
  const lang = useLanguagePreference();
  const sim = useSimulationRecords();
  const [authorizingRole, setAuthorizingRole] = useState('Regional Pharmacy Director');
  const [dismissedAlert, setDismissedAlert] = useState(false);
  const actions = useProposalActions(sim.setRecords, authorizingRole);
  const selectScenario = useCallback((id: ScenarioId) => { sim.resetToPreset(id); actions.clearProposalState(); setDismissedAlert(false); }, [sim, actions]);
  const updateRecord = useCallback((recordId: string, patch: Partial<Pick<InventoryRecord, 'stockUnits' | 'dailyConsumption' | 'daysUntilExpiry'>>) => {
    sim.setRecords((prev) => { const next = prev.map((r) => (r.recordId === recordId ? { ...r, ...patch } : r)); saveStoredRecords(next); return next; });
  }, [sim]);
  const updateTransportConstraints = useCallback((patch: Partial<TransportConstraints>) => sim.setConstraints((p) => ({ ...p, ...patch })), [sim]);
  const resetSimulation = useCallback(() => selectScenario('baseline'), [selectScenario]);
  const dismissAlert = useCallback(() => setDismissedAlert(true), []);
  const value = buildContextValue(activeTab, setActiveTab, lang, sim, authorizingRole, setAuthorizingRole, actions, selectScenario, updateRecord, updateTransportConstraints, resetSimulation, dismissedAlert, dismissAlert);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/** Consumes MedPulse AI global supply-chain context. */
export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppContextProvider');
  return ctx;
}
