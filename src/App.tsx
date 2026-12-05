// ============================================================
// src/App.tsx
// Thin AppShell router & RTL layout orchestrator (<= 25 lines per fn)
// ============================================================
import { memo } from 'react';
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
import { SUPPORTED_LANGUAGES } from '@/lib/constants';
import { RiskLevel, TabId } from '@/types';

const ActiveTabViewport = memo(function ActiveTabViewport() {
  const ctx = useAppContext();
  const intel = useSupplyIntelligence();
  const ai = useAiBriefing();
  if (ctx.activeTab === TabId.Dashboard) {
    return <PredictiveDashboard facilities={ctx.facilities} medicines={ctx.medicines} records={ctx.records} predictions={intel.predictions} proposals={intel.proposals} kpis={intel.kpis} onUpdateRecord={ctx.updateRecord} />;
  }
  if (ctx.activeTab === TabId.Expiry) {
    return <ExpiryIntelligencePanel expiryRisks={intel.expiryRisks} onNavigateToRedistribution={() => ctx.setActiveTab(TabId.Redistribution)} />;
  }
  if (ctx.activeTab === TabId.Redistribution) {
    return <RedistributionPanel proposals={intel.proposals} approvedCount={ctx.approvedProposalIds.length} constraints={ctx.transportConstraints} authorizingRole={ctx.authorizingRole} auditLog={ctx.transferAuditLog} onUpdateConstraints={ctx.updateTransportConstraints} onChangeRole={ctx.setAuthorizingRole} onApprove={ctx.executeTransfer} onReject={ctx.rejectProposal} />;
  }
  if (ctx.activeTab === TabId.Procurement) return <ProcurementPanel recommendations={intel.procurementPlan} />;
  return <AiDecisionPanel language={ctx.language} briefing={ai.briefing} isLoading={ai.isLoading} error={ai.error} onGenerate={ai.generateBriefing} />;
});

function AppShell() {
  const { activeTab, setActiveTab, language, setLanguage, scenarioId, selectScenario, resetSimulation, dismissedAlert, dismissAlert } = useAppContext();
  const { predictions, kpis } = useSupplyIntelligence();
  const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0];
  const critical = predictions.find((p) => p.riskLevel === RiskLevel.Critical);
  return (
    <div dir={langMeta.dir} className={`min-h-screen flex flex-col bg-[#020817] text-slate-100 ${langMeta.dir === 'rtl' ? 'font-arabic' : ''}`}>
      <AppHeader activeTab={activeTab} onSelectTab={setActiveTab} language={language} onSelectLanguage={setLanguage} criticalCount={kpis.criticalCount} />
      <main id="main-panel" role="tabpanel" aria-labelledby={`tab-${activeTab}`} tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 flex flex-col gap-6">
        <ScenarioSelector activeScenario={scenarioId} onSelect={selectScenario} onReset={resetSimulation} />
        <AlertBanner criticalPrediction={critical} dismissed={dismissedAlert} onDismiss={dismissAlert} onGoToRedistribution={() => setActiveTab(TabId.Redistribution)} />
        <ActiveTabViewport />
      </main>
      <AppFooter />
    </div>
  );
}

/** Root MedPulse AI application wrapped in global supply-chain context. */
export default function App() {
  return (
    <AppContextProvider>
      <AppShell />
    </AppContextProvider>
  );
}
