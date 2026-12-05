// ============================================================
// src/components/Redistribution/TransferProposalCard.tsx
// Individual transfer proposal card with 44px touch targets
// ============================================================
import { memo } from 'react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import type { TransferProposal } from '@/types';

const ProposalMetrics = memo(function ProposalMetrics({ proposal }: { proposal: TransferProposal }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-800/50 rounded-xl p-3 text-xs">
      <div><span className="text-slate-400 block">Distance / Transit</span><strong className="text-white">{proposal.distanceKm} km ({proposal.estimatedTransitHours}h)</strong></div>
      <div><span className="text-slate-400 block">Cold-Chain / Expiry</span><strong className="text-emerald-400">{proposal.coldChainVerified ? 'Verified' : 'Standard'} · {proposal.donorBatchExpiryDays}d</strong></div>
      <div><span className="text-slate-400 block">Expiry Rescued</span><strong className="text-amber-300">{proposal.expiryUnitsSaved} units</strong></div>
      <div><span className="text-slate-400 block">Recipient Runway</span><strong className="text-emerald-300">{proposal.recipientDaysBefore}d → {proposal.recipientDaysAfter}d</strong></div>
    </div>
  );
});

const ProposalButtons = memo(function ProposalButtons({
  proposal, onApprove, onReject,
}: {
  proposal: TransferProposal; onApprove: (p: TransferProposal) => void; onReject: (id: string) => void;
}) {
  const isDone = proposal.status !== 'pending';
  return (
    <div className="flex flex-wrap items-center gap-2 pt-1">
      <button
        type="button" disabled={isDone} onClick={() => onApprove(proposal)}
        className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        {proposal.status === 'approved' ? '✅ Transfer Executed' : 'Approve & Execute Transfer'}
      </button>
      <button
        type="button" disabled={isDone} onClick={() => onReject(proposal.proposalId)}
        className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all focus:outline-none focus:ring-2 focus:ring-slate-400"
      >
        {proposal.status === 'rejected' ? 'Dismissed' : 'Defer'}
      </button>
    </div>
  );
});

export const TransferProposalCard = memo(function TransferProposalCard({
  proposal, onApprove, onReject,
}: {
  proposal: TransferProposal; onApprove: (p: TransferProposal) => void; onReject: (id: string) => void;
}) {
  return (
    <article aria-label={`Transfer proposal ${proposal.proposalId}`} className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-bold text-white text-sm">{proposal.medicineName}</h3>
          <p className="text-xs text-sky-300 font-medium mt-0.5">{proposal.fromFacilityName} → {proposal.toFacilityName}</p>
        </div>
        <StatusBadge level={proposal.urgency} suffix={`${proposal.transferUnits} units`} />
      </div>
      <p className="text-xs text-slate-300 leading-relaxed">{proposal.rationale}</p>
      <ProposalMetrics proposal={proposal} />
      <ProposalButtons proposal={proposal} onApprove={onApprove} onReject={onReject} />
    </article>
  );
});
