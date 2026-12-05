// ============================================================
// src/components/Dashboard/NetworkFlowSvg.tsx
// Native SVG 3-facility topology & transfer arcs + .sr-only twin
// ============================================================
import { memo } from 'react';
import { RiskLevel, type Facility, type StockoutPrediction, type TransferProposal } from '@/types';

const NODE_COLORS: Record<RiskLevel, string> = {
  [RiskLevel.Critical]: '#ef4444', [RiskLevel.High]: '#f97316',
  [RiskLevel.Moderate]: '#f59e0b', [RiskLevel.Healthy]: '#10b981',
};

function getWorstRisk(facilityId: string, predictions: StockoutPrediction[]): RiskLevel {
  const rank: Record<RiskLevel, number> = { critical: 0, high: 1, moderate: 2, healthy: 3 };
  return predictions
    .filter((p) => p.facilityId === facilityId)
    .reduce<RiskLevel>((w, p) => (rank[p.riskLevel] < rank[w] ? p.riskLevel : w), RiskLevel.Healthy);
}

const FlowArc = memo(function FlowArc({ flow, facMap }: { flow: TransferProposal; facMap: Map<string, Facility> }) {
  const from = facMap.get(flow.fromFacilityId);
  const to = facMap.get(flow.toFacilityId);
  if (!from || !to) return null;
  const mx = (from.coordinates.x + to.coordinates.x) / 2;
  const my = (from.coordinates.y + to.coordinates.y) / 2 - 18;
  return (
    <g>
      <path
        d={`M${from.coordinates.x},${from.coordinates.y} Q${mx},${my} ${to.coordinates.x},${to.coordinates.y}`}
        fill="none" stroke={flow.status === 'approved' ? '#10b981' : '#0ea5e9'} strokeWidth={2.5}
        strokeDasharray={flow.status === 'approved' ? undefined : '6 4'}
      />
      <rect x={mx - 22} y={my - 9} width={44} height={18} rx={6} fill="#0f172a" stroke="#0ea5e9" strokeWidth={1} />
      <text x={mx} y={my + 4} textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="700">+{flow.transferUnits}u</text>
    </g>
  );
});

const NetworkSrSummary = memo(function NetworkSrSummary({ facilities, predictions, activeFlows }: { facilities: Facility[]; predictions: StockoutPrediction[]; activeFlows: TransferProposal[] }) {
  return (
    <ul className="sr-only" aria-label="Regional supply network topology description">
      {facilities.map((f) => (
        <li key={f.facilityId}>{f.name} ({f.region}): status {getWorstRisk(f.facilityId, predictions)}.</li>
      ))}
      {activeFlows.map((flow) => (
        <li key={flow.proposalId}>{flow.transferUnits}u of {flow.medicineName}: {flow.fromFacilityName} to {flow.toFacilityName} ({flow.distanceKm} km).</li>
      ))}
    </ul>
  );
});

export const NetworkFlowSvg = memo(function NetworkFlowSvg({ facilities, predictions, proposals }: { facilities: Facility[]; predictions: StockoutPrediction[]; proposals: TransferProposal[] }) {
  const facMap = new Map(facilities.map((f) => [f.facilityId, f]));
  const activeFlows = proposals.filter((p) => p.status !== 'rejected').slice(0, 4);
  return (
    <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white flex items-center gap-2"><span aria-hidden="true">🗺️</span> Regional Supply Network Topology</h2>
        <span className="text-xs text-slate-400">{activeFlows.length} active transfer routes</span>
      </div>
      <NetworkSrSummary facilities={facilities} predictions={predictions} activeFlows={activeFlows} />
      <svg viewBox="0 0 490 210" aria-hidden="true" role="presentation" className="w-full h-52 rounded-xl bg-[#020817]/80 border border-slate-800">
        {activeFlows.map((flow) => <FlowArc key={flow.proposalId} flow={flow} facMap={facMap} />)}
        {facilities.map((f) => (
          <g key={f.facilityId}>
            <circle cx={f.coordinates.x} cy={f.coordinates.y} r={24} fill="#0f172a" stroke={NODE_COLORS[getWorstRisk(f.facilityId, predictions)]} strokeWidth={3} />
            <text x={f.coordinates.x} y={f.coordinates.y + 4} textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">{f.shortCode}</text>
            <text x={f.coordinates.x} y={f.coordinates.y + 39} textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="600">{f.name.split(' (')[0]}</text>
          </g>
        ))}
      </svg>
    </div>
  );
});
