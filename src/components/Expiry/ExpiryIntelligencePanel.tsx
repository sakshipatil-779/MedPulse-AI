// ============================================================
// src/components/Expiry/ExpiryIntelligencePanel.tsx
// Medicine Expiry Intelligence: SVG wastage bar chart + .sr-only twin
// ============================================================
import { memo } from 'react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import type { ExpiryAction, ExpiryRiskAssessment } from '@/types';

const ACTION_LABELS: Record<ExpiryAction, string> = {
  PRIORITY_TRANSFER: '🚚 Priority Transfer Out',
  FEFO_ROTATION: '🔄 Enforce FEFO Dispensing',
  MONITOR: '👁️ Standard Shelf Monitor',
};

const ExpiryBarRow = memo(function ExpiryBarRow({ item, idx, maxStock }: { item: ExpiryRiskAssessment; idx: number; maxStock: number }) {
  const y = 16 + idx * 36;
  const consumedW = (item.projectedConsumedBeforeExpiry / maxStock) * 340;
  const wasteW = Math.max(0, (item.stockUnits / maxStock) * 340 - consumedW);
  return (
    <g>
      <text x={8} y={y + 15} fill="#e2e8f0" fontSize="11" fontWeight="600">
        {item.facilityName.split(' (')[0]} · {item.medicineName.split(' (')[0]}
      </text>
      <rect x={210} y={y + 3} width={Math.max(4, consumedW)} height={16} rx={4} fill="#10b981" />
      {wasteW > 0 && <rect x={210 + consumedW} y={y + 3} width={wasteW} height={16} rx={4} fill="#f59e0b" />}
      <text x={560} y={y + 15} fill="#cbd5e1" fontSize="11" fontWeight="700">
        {item.projectedWastageUnits}u risk ({item.daysUntilExpiry}d)
      </text>
    </g>
  );
});

const ExpiryChartCard = memo(function ExpiryChartCard({ expiryRisks, onNavigate }: { expiryRisks: ExpiryRiskAssessment[]; onNavigate: () => void }) {
  const maxStock = Math.max(...expiryRisks.map((e) => e.stockUnits), 1);
  return (
    <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-white flex items-center gap-2"><span aria-hidden="true">⏳</span> Expiry Wastage Projection (Consumed vs. At-Risk Units)</h2>
        <button
          type="button" onClick={onNavigate}
          className="min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 transition-all focus:outline-none focus:ring-2 focus:ring-emerald-400"
        >
          Route Expiring Stock →
        </button>
      </div>
      <ul className="sr-only" aria-label="Medicine expiry wastage projection description">
        {expiryRisks.map((e) => (
          <li key={e.recordId}>{e.facilityName} {e.medicineName} ({e.batchCode}): {e.projectedWastageUnits}u wastage risk in {e.daysUntilExpiry}d.</li>
        ))}
      </ul>
      <svg viewBox="0 0 640 240" aria-hidden="true" role="presentation" className="w-full h-60 bg-[#020817]/70 rounded-xl border border-slate-800 p-2">
        {expiryRisks.slice(0, 6).map((item, idx) => <ExpiryBarRow key={item.recordId} item={item} idx={idx} maxStock={maxStock} />)}
      </svg>
    </div>
  );
});

const ExpiryRiskCard = memo(function ExpiryRiskCard({ item }: { item: ExpiryRiskAssessment }) {
  return (
    <article aria-label={`${item.facilityName} ${item.medicineName} expiry card`} className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-bold text-white text-sm">{item.medicineName}</h3>
          <p className="text-xs text-slate-400">{item.facilityName} · Batch {item.batchCode}</p>
        </div>
        <StatusBadge level={item.severity} />
      </div>
      <div className="grid grid-cols-3 gap-2 text-center bg-slate-800/50 rounded-xl p-2.5 text-xs">
        <div><p className="text-slate-400">Expires In</p><p className="font-bold text-white text-sm">{item.daysUntilExpiry}d</p></div>
        <div><p className="text-slate-400">At-Risk</p><p className="font-bold text-amber-400 text-sm">{item.projectedWastageUnits}u</p></div>
        <div><p className="text-slate-400">Loss Exposure</p><p className="font-bold text-red-300 text-sm">${item.estimatedLossUsd.toFixed(0)}</p></div>
      </div>
      <p className="text-xs font-semibold text-sky-300">{ACTION_LABELS[item.recommendedAction]}</p>
    </article>
  );
});

export const ExpiryIntelligencePanel = memo(function ExpiryIntelligencePanel({ expiryRisks, onNavigateToRedistribution }: { expiryRisks: ExpiryRiskAssessment[]; onNavigateToRedistribution: () => void }) {
  return (
    <section aria-label="Medicine Expiry Intelligence" className="flex flex-col gap-6 fade-in">
      <ExpiryChartCard expiryRisks={expiryRisks} onNavigate={onNavigateToRedistribution} />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {expiryRisks.map((item) => <ExpiryRiskCard key={item.recordId} item={item} />)}
      </div>
    </section>
  );
});
