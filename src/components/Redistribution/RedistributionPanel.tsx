// ============================================================
// src/components/Redistribution/RedistributionPanel.tsx
// Smart Resource Redistribution with transport constraints & sign-off log
// ============================================================
import { memo } from 'react';
import type { ApprovedTransferLog, TransferProposal, TransportConstraints } from '@/types';
import { TransferProposalCard } from './TransferProposalCard';
import { TransportConstraintsBar } from './TransportConstraintsBar';

const RedistributionHeader = memo(function RedistributionHeader({ approvedCount }: { approvedCount: number }) {
  return (
    <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold text-white flex items-center gap-2"><span aria-hidden="true">🚚</span> Smart Resource Redistribution Engine</h2>
        <p className="text-xs text-slate-400 mt-1">Matches expiring &amp; surplus stock to deficits under expiry, cold-chain, and transit constraints.</p>
      </div>
      <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-900/40 text-emerald-300 border border-emerald-500/40">{approvedCount} Approved This Session</span>
    </div>
  );
});

const TransferAuditPanel = memo(function TransferAuditPanel({ logs }: { logs: ApprovedTransferLog[] }) {
  if (logs.length === 0) return null;
  return (
    <div className="bg-slate-900/60 rounded-2xl border border-emerald-500/30 p-4 flex flex-col gap-2">
      <h3 className="text-sm font-bold text-emerald-300">Authorized Dispatch Audit Log</h3>
      <ul className="space-y-1 text-xs text-slate-300">
        {logs.map((log, i) => (
          <li key={`${log.proposalId}-${i}`}>[{log.approvedAt}] <strong>{log.authorizedBy}</strong> authorized {log.transferUnits}u of {log.medicineName}: {log.fromFacilityName} → {log.toFacilityName}</li>
        ))}
      </ul>
    </div>
  );
});

const ProposalGrid = memo(function ProposalGrid({ proposals, onApprove, onReject }: { proposals: TransferProposal[]; onApprove: (p: TransferProposal) => void; onReject: (id: string) => void }) {
  if (proposals.length === 0) {
    return (
      <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-8 text-center text-slate-400 text-sm">
        No eligible inter-facility transfers under current stock &amp; transportation constraints.
      </div>
    );
  }
  return <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{proposals.map((p) => <TransferProposalCard key={p.proposalId} proposal={p} onApprove={onApprove} onReject={onReject} />)}</div>;
});

export const RedistributionPanel = memo(function RedistributionPanel({
  proposals, approvedCount, constraints, authorizingRole, auditLog, onUpdateConstraints, onChangeRole, onApprove, onReject,
}: {
  proposals: TransferProposal[]; approvedCount: number; constraints: TransportConstraints; authorizingRole: string;
  auditLog: ApprovedTransferLog[]; onUpdateConstraints: (p: Partial<TransportConstraints>) => void;
  onChangeRole: (r: string) => void; onApprove: (p: TransferProposal) => void; onReject: (id: string) => void;
}) {
  return (
    <section aria-label="Smart Resource Redistribution" className="flex flex-col gap-5 fade-in">
      <RedistributionHeader approvedCount={approvedCount} />
      <TransportConstraintsBar constraints={constraints} authorizingRole={authorizingRole} onUpdateConstraints={onUpdateConstraints} onChangeRole={onChangeRole} />
      <TransferAuditPanel logs={auditLog} />
      <ProposalGrid proposals={proposals} onApprove={onApprove} onReject={onReject} />
    </section>
  );
});
