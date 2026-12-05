// ============================================================
// src/context/types.ts
// AppContext interface definitions separated for modular clarity
// ============================================================
import type {
  ApprovedTransferLog,
  Facility,
  InventoryRecord,
  MedicineSpec,
  ScenarioId,
  SupportedLanguage,
  TabId,
  TransferProposal,
  TransportConstraints,
} from '@/types';

export interface AppContextValue {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  scenarioId: ScenarioId;
  selectScenario: (id: ScenarioId) => void;
  facilities: Facility[];
  medicines: MedicineSpec[];
  records: InventoryRecord[];
  updateRecord: (recordId: string, patch: Partial<Pick<InventoryRecord, 'stockUnits' | 'dailyConsumption' | 'daysUntilExpiry'>>) => void;
  transportConstraints: TransportConstraints;
  updateTransportConstraints: (patch: Partial<TransportConstraints>) => void;
  authorizingRole: string;
  setAuthorizingRole: (role: string) => void;
  executeTransfer: (proposal: TransferProposal) => void;
  approvedProposalIds: string[];
  rejectedProposalIds: string[];
  transferAuditLog: ApprovedTransferLog[];
  rejectProposal: (proposalId: string) => void;
  resetSimulation: () => void;
  dismissedAlert: boolean;
  dismissAlert: () => void;
}
