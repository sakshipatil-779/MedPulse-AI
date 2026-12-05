// ============================================================
// src/App.tsx
// Thin AppShell router & layout orchestrator
// ============================================================
import { PredictiveDashboard } from '@/components/Dashboard/PredictiveDashboard';
import { ExpiryIntelligencePanel } from '@/components/Expiry/ExpiryIntelligencePanel';
import { AiDecisionPanel } from '@/components/Intelligence/AiDecisionPanel';
import { AlertBanner } from '@/components/Layout/AlertBanner';
import { AppFooter } from '@/components/Layout/AppFooter';
import { AppHeader } from '@/components/Layout/AppHeader';
import { ProcurementPanel } from '@/components/Procurement/ProcurementPanel';
import { RedistributionPanel } from '@/components/Redistribution/RedistributionPanel';
import { ScenarioSelector } from '@/components/shared/ScenarioSelector';
import { AppContextProvider, useAppContext } from '@/context/AppContext';
import { useAiBriefing } from '@/hooks/useAiBriefing';
import { useSupplyIntelligence } from '@/hooks/useSupplyIntelligence';
import { RiskLevel, TabId } from '@/types';

function AppShell() {
  const {
    activeTab, setActiveTab, language, setLanguage, scenarioId, selectScenario,
    facilities, medicines, records, updateRecord, executeTransfer, approvedProposalIds,
    rejectProposal, resetSimulation, dismissedAlert, dismissAlert,
  } = useAppContext();
  const { predictions, expiryRisks, proposals, procurementPlan, kpis } = useSupplyIntelligence();
  const { briefing, isLoading, error, generateBriefing } = useAiBriefing();
  const criticalPrediction = predictions.find((p) => p.riskLevel === RiskLevel.Critical);

  return (
    <div className="min-h-screen flex flex-col bg-[#020817] text-slate-100">
      <AppHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        language={language}
        onSelectLanguage={setLanguage}
        criticalCount={kpis.criticalCount}
      />

      <main id="main-panel" role="tabpanel" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 flex flex-col gap-6">
        <ScenarioSelector activeScenario={scenarioId} onSelect={selectScenario} onReset={resetSimulation} />
        <AlertBanner
          criticalPrediction={criticalPrediction}
          dismissed={dismissedAlert}
          onDismiss={dismissAlert}
          onGoToRedistribution={() => setActiveTab(TabId.Redistribution)}
        />

        {activeTab === TabId.Dashboard && (
          <PredictiveDashboard
            facilities={facilities}
            medicines={medicines}
            records={records}
            predictions={predictions}
            proposals={proposals}
            kpis={kpis}
            onUpdateRecord={updateRecord}
          />
        )}
        {activeTab === TabId.Expiry && (
          <ExpiryIntelligencePanel
            expiryRisks={expiryRisks}
            onNavigateToRedistribution={() => setActiveTab(TabId.Redistribution)}
          />
        )}
        {activeTab === TabId.Redistribution && (
          <RedistributionPanel
            proposals={proposals}
            approvedCount={approvedProposalIds.length}
            onApprove={(p) => executeTransfer(p.fromFacilityId, p.toFacilityId, p.medicineId, p.transferUnits, p.proposalId)}
            onReject={rejectProposal}
          />
        )}
        {activeTab === TabId.Procurement && <ProcurementPanel recommendations={procurementPlan} />}
        {activeTab === TabId.Intelligence && (
          <AiDecisionPanel
            language={language}
            briefing={briefing}
            isLoading={isLoading}
            error={error}
            onGenerate={generateBriefing}
          />
        )}
      </main>

      <AppFooter />
    </div>
  );
}

export default function App() {
  return (
    <AppContextProvider>
      <AppShell />
    </AppContextProvider>
  );
}
