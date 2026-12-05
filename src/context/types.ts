// ============================================================
// src/context/types.ts
// AppContext interface definitions separated to keep provider <= 160 lines
// ============================================================
import type {
  Facility,
  InventoryRecord,
  MedicineSpec,
  ScenarioId,
  SupportedLanguage,
  TabId,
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
  executeTransfer: (fromFacilityId: string, toFacilityId: string, medicineId: string, units: number, proposalId: string) => void;
  approvedProposalIds: string[];
  rejectedProposalIds: string[];
  rejectProposal: (proposalId: string) => void;
  resetSimulation: () => void;
  dismissedAlert: boolean;
  dismissAlert: () => void;
}
