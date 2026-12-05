// ============================================================
// src/components/Dashboard/NetworkFlowSvg.tsx
// Native SVG 3-facility supply topology & transfer arcs + .sr-only twin
// Per ACCESSIBILITY.md §3 & EFFICIENCY.md: zero external chart libraries
// ============================================================
import { memo } from 'react';
import { RiskLevel, type Facility, type StockoutPrediction, type TransferProposal } from '@/types';

interface NetworkFlowSvgProps {
  facilities: Facility[];
  predictions: StockoutPrediction[];
  proposals: TransferProposal[];
}

function getFacilityWorstRisk(facilityId: string, predictions: StockoutPrediction[]): RiskLevel {
  const rank: Record<RiskLevel, number> = { critical: 0, high: 1, moderate: 2, healthy: 3 };
  const facPreds = predictions.filter((p) => p.facilityId === facilityId);
  return facPreds.reduce<RiskLevel>(
    (worst, p) => (rank[p.riskLevel] < rank[worst] ? p.riskLevel : worst),
    RiskLevel.Healthy
  );
}

const NODE_COLORS: Record<RiskLevel, string> = {
  [RiskLevel.Critical]: '#ef4444',
  [RiskLevel.High]: '#f97316',
  [RiskLevel.Moderate]: '#f59e0b',
  [RiskLevel.Healthy]: '#10b981',
};

export const NetworkFlowSvg = memo(function NetworkFlowSvg({
  facilities,
  predictions,
  proposals,
}: NetworkFlowSvgProps) {
  const facMap = new Map(facilities.map((f) => [f.facilityId, f]));
  const activeFlows = proposals.filter((p) => p.status !== 'rejected').slice(0, 4);

  return (
    <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <span aria-hidden="true">🗺️</span> Regional Supply Network Topology
        </h2>
        <span className="text-xs text-slate-400">{activeFlows.length} active transfer routes</span>
      </div>

      {/* Screen-reader only twin representation (WCAG SC 1.1.1) */}
      <ul className="sr-only" aria-label="Regional supply network topology description">
        {facilities.map((f) => {
          const worst = getFacilityWorstRisk(f.facilityId, predictions);
          return (
            <li key={f.facilityId}>
              {f.name} in {f.region}: worst supply status {worst}, cold-chain {f.coldChainCapable ? 'enabled' : 'disabled'}.
            </li>
          );
        })}
        {activeFlows.map((flow) => (
          <li key={flow.proposalId}>
            Recommended transfer: {flow.transferUnits} units of {flow.medicineName} from {flow.fromFacilityName} to{' '}
            {flow.toFacilityName} ({flow.distanceKm} km).
          </li>
        ))}
      </ul>

      <svg viewBox="0 0 490 210" aria-hidden="true" role="presentation" className="w-full h-52 rounded-xl bg-[#020817]/80 border border-slate-800">
        {activeFlows.map((flow) => {
          const from = facMap.get(flow.fromFacilityId);
          const to = facMap.get(flow.toFacilityId);
          if (!from || !to) return null;
          const mx = (from.coordinates.x + to.coordinates.x) / 2;
          const my = (from.coordinates.y + to.coordinates.y) / 2 - 18;
          return (
            <g key={flow.proposalId}>
              <path
                d={`M${from.coordinates.x},${from.coordinates.y} Q${mx},${my} ${to.coordinates.x},${to.coordinates.y}`}
                fill="none"
                stroke={flow.status === 'approved' ? '#10b981' : '#0ea5e9'}
                strokeWidth={2.5}
                strokeDasharray={flow.status === 'approved' ? undefined : '6 4'}
              />
              <rect x={mx - 22} y={my - 9} width={44} height={18} rx={6} fill="#0f172a" stroke="#0ea5e9" strokeWidth={1} />
              <text x={mx} y={my + 4} textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="700">
                +{flow.transferUnits}u
              </text>
            </g>
          );
        })}

        {facilities.map((f) => {
          const worst = getFacilityWorstRisk(f.facilityId, predictions);
          const stroke = NODE_COLORS[worst];
          return (
            <g key={f.facilityId}>
              <circle cx={f.coordinates.x} cy={f.coordinates.y} r={24} fill="#0f172a" stroke={stroke} strokeWidth={3} />
              <text x={f.coordinates.x} y={f.coordinates.y + 4} textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">
                {f.shortCode}
              </text>
              <text x={f.coordinates.x} y={f.coordinates.y + 39} textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="600">
                {f.name.split(' (')[0]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
});
