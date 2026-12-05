// ============================================================
// src/components/Dashboard/PredictiveDashboard.tsx
// Predictive Stockout Intelligence dashboard, KPIs & forecast matrix
// ============================================================
import { memo } from 'react';
import { Sparkline } from '@/components/shared/Sparkline';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { RiskLevel, type Facility, type InventoryRecord, type MedicineSpec, type StockoutPrediction, type TransferProposal } from '@/types';
import { InventoryEditorCard } from './InventoryEditorCard';
import { NetworkFlowSvg } from './NetworkFlowSvg';

interface PredictiveDashboardProps {
  facilities: Facility[];
  medicines: MedicineSpec[];
  records: InventoryRecord[];
  predictions: StockoutPrediction[];
  proposals: TransferProposal[];
  kpis: {
    criticalCount: number;
    totalWastageUnits: number;
    potentialSavingsUsd: number;
    activeProposals: number;
    unitsSavedByTransfers: number;
  };
  onUpdateRecord: (
    recordId: string,
    patch: Partial<Pick<InventoryRecord, 'stockUnits' | 'dailyConsumption' | 'daysUntilExpiry'>>
  ) => void;
}

const SPARK_COLORS: Record<RiskLevel, string> = {
  [RiskLevel.Critical]: '#ef4444',
  [RiskLevel.High]: '#f97316',
  [RiskLevel.Moderate]: '#f59e0b',
  [RiskLevel.Healthy]: '#10b981',
};

export const PredictiveDashboard = memo(function PredictiveDashboard({
  facilities,
  medicines,
  records,
  predictions,
  proposals,
  kpis,
  onUpdateRecord,
}: PredictiveDashboardProps) {
  const recordMap = new Map(records.map((r) => [r.recordId, r]));

  return (
    <section aria-label="Predictive Stockout Intelligence Dashboard" className="flex flex-col gap-6 fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4">
          <p className="text-xs text-slate-400 font-medium">Medicines at Stockout Risk</p>
          <p className="text-3xl font-black text-red-400 mt-1">{kpis.criticalCount}</p>
          <p className="text-xs text-slate-400 mt-1">Runway &le; 7 days across network</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs text-slate-400 font-medium">Units at Expiry Wastage Risk</p>
          <p className="text-3xl font-black text-amber-400 mt-1">{kpis.totalWastageUnits}</p>
          <p className="text-xs text-slate-400 mt-1">Est. ${kpis.potentialSavingsUsd.toFixed(0)} value exposed</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs text-slate-400 font-medium">Pending Smart Transfers</p>
          <p className="text-3xl font-black text-sky-400 mt-1">{kpis.activeProposals}</p>
          <p className="text-xs text-slate-400 mt-1">Surplus matched to deficits</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs text-slate-400 font-medium">Expiring Units Rescued</p>
          <p className="text-3xl font-black text-emerald-400 mt-1">{kpis.unitsSavedByTransfers}</p>
          <p className="text-xs text-slate-400 mt-1">Via cross-facility redistribution</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <NetworkFlowSvg facilities={facilities} predictions={predictions} proposals={proposals} />
        <InventoryEditorCard records={records} facilities={facilities} medicines={medicines} onUpdateRecord={onUpdateRecord} />
      </div>

      <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-col gap-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <span aria-hidden="true">📉</span> Predictive Stockout Runway Matrix
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-700/70 text-xs text-slate-400 uppercase">
                <th className="py-2.5 pr-4">Facility</th>
                <th className="py-2.5 pr-4">Medicine</th>
                <th className="py-2.5 pr-4">Stock</th>
                <th className="py-2.5 pr-4">7-Day Trend</th>
                <th className="py-2.5 pr-4">Effective Burn</th>
                <th className="py-2.5 pr-4">Runway</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {predictions.map((p) => {
                const rec = recordMap.get(p.recordId);
                return (
                  <tr key={p.recordId} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 pr-4 font-semibold text-white">{p.facilityName}</td>
                    <td className="py-3 pr-4 text-slate-200">{p.medicineName}</td>
                    <td className="py-3 pr-4 font-bold text-slate-100">{p.stockUnits} u</td>
                    <td className="py-3 pr-4">
                      <Sparkline
                        values={rec?.consumptionHistory ?? [p.effectiveDailyBurn]}
                        color={SPARK_COLORS[p.riskLevel]}
                        label={`${p.facilityName} ${p.medicineName} consumption`}
                      />
                    </td>
                    <td className="py-3 pr-4 text-slate-300">
                      {p.effectiveDailyBurn}/day <span className="text-xs text-slate-400">({p.trendMultiplier}x)</span>
                    </td>
                    <td className="py-3 pr-4 font-bold text-white">{p.daysUntilStockout} d</td>
                    <td className="py-3">
                      <StatusBadge level={p.riskLevel} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
});
