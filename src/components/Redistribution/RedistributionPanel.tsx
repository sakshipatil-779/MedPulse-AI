// ============================================================
// src/components/Redistribution/RedistributionPanel.tsx
// Smart Resource Redistribution workflow for authorized personnel
// ============================================================
import { memo } from 'react';
import type { TransferProposal } from '@/types';
import { TransferProposalCard } from './TransferProposalCard';

interface RedistributionPanelProps {
  proposals: TransferProposal[];
  approvedCount: number;
  onApprove: (proposal: TransferProposal) => void;
  onReject: (proposalId: string) => void;
}

export const RedistributionPanel = memo(function RedistributionPanel({
  proposals,
  approvedCount,
  onApprove,
  onReject,
}: RedistributionPanelProps) {
  return (
    <section aria-label="Smart Resource Redistribution" className="flex flex-col gap-5 fade-in">
      <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span aria-hidden="true">🚚</span> Smart Resource Redistribution Engine
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Matches expiring &amp; surplus batches to imminent deficits while preserving donor safety buffers, cold-chain integrity, and transit constraints.
          </p>
        </div>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-900/40 text-emerald-300 border border-emerald-500/40">
          {approvedCount} Approved This Session
        </span>
      </div>

      {proposals.length === 0 ? (
        <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-8 text-center text-slate-400 text-sm">
          ✅ All facilities currently meet their 14-day safety buffer. No inter-facility transfers required.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {proposals.map((proposal) => (
            <TransferProposalCard
              key={proposal.proposalId}
              proposal={proposal}
              onApprove={onApprove}
              onReject={onReject}
            />
          ))}
        </div>
      )}
    </section>
  );
});
