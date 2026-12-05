// ============================================================
// src/components/Dashboard/PredictiveDashboard.tsx
// Predictive Stockout Intelligence dashboard & runway table
// ============================================================
import { memo } from 'react';
import { Sparkline } from '@/components/shared/Sparkline';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { RiskLevel, type Facility, type InventoryRecord, type MedicineSpec, type StockoutPrediction, type TransferProposal } from '@/types';
import { FacilityMedicineMatrix } from './FacilityMedicineMatrix';
import { InventoryEditorCard } from './InventoryEditorCard';
import { NetworkFlowSvg } from './NetworkFlowSvg';

const SPARK_COLORS: Record<RiskLevel, string> = {
  [RiskLevel.Critical]: '#ef4444', [RiskLevel.High]: '#f97316',
  [RiskLevel.Moderate]: '#f59e0b', [RiskLevel.Healthy]: '#10b981',
};

const KpiTile = memo(function KpiTile({ label, value, colorClass, note }: { label: string; value: string | number; colorClass: string; note: string }) {
  return (
    <div className="glass-card p-4">
      <p className="text-xs text-slate-400 font-medium">{label}</p>
      <p className={`text-3xl font-black mt-1 ${colorClass}`}>{value}</p>
      <p className="text-xs text-slate-400 mt-1">{note}</p>
    </div>
  );
});

const KpiGrid = memo(function KpiGrid({ kpis }: { kpis: { criticalCount: number; totalWastageUnits: number; potentialSavingsUsd: number; activeProposals: number; unitsSavedByTransfers: number } }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <KpiTile label="Medicines at Stockout Risk" value={kpis.criticalCount} colorClass="text-red-400" note="Runway <= 7 days across network" />
      <KpiTile label="Units at Expiry Wastage Risk" value={kpis.totalWastageUnits} colorClass="text-amber-400" note={`Est. $${kpis.potentialSavingsUsd.toFixed(0)} value exposed`} />
      <KpiTile label="Pending Smart Transfers" value={kpis.activeProposals} colorClass="text-sky-400" note="Surplus matched to deficits" />
      <KpiTile label="Expiring Units Rescued" value={kpis.unitsSavedByTransfers} colorClass="text-emerald-400" note="Via cross-facility redistribution" />
    </div>
  );
});

const StockoutRow = memo(function StockoutRow({ p, history }: { p: StockoutPrediction; history: number[] }) {
  return (
    <tr className="hover:bg-slate-800/30 transition-colors">
      <td className="py-3 pr-4 font-semibold text-white">{p.facilityName}</td>
      <td className="py-3 pr-4 text-slate-200">{p.medicineName}</td>
      <td className="py-3 pr-4 font-bold text-slate-100">{p.stockUnits} u</td>
      <td className="py-3 pr-4"><Sparkline values={history} color={SPARK_COLORS[p.riskLevel]} label={`${p.facilityName} ${p.medicineName} burn`} /></td>
      <td className="py-3 pr-4 text-slate-300">{p.effectiveDailyBurn}/d <span className="text-xs text-slate-400">({p.trendMultiplier}x · {p.forecastConfidence}%)</span></td>
      <td className="py-3 pr-4 font-bold text-white">{p.daysUntilStockout} d <span className="text-xs font-normal text-slate-400">({p.predictedStockoutDate})</span></td>
      <td className="py-3"><StatusBadge level={p.riskLevel} /></td>
    </tr>
  );
});

const RunwayTableHead = memo(function RunwayTableHead() {
  return (
    <thead>
      <tr className="border-b border-slate-700/70 text-xs text-slate-400 uppercase">
        <th scope="col" className="py-2.5 pr-4">Facility</th>
        <th scope="col" className="py-2.5 pr-4">Medicine</th>
        <th scope="col" className="py-2.5 pr-4">Stock</th>
        <th scope="col" className="py-2.5 pr-4">7-Day Trend</th>
        <th scope="col" className="py-2.5 pr-4">Burn (Conf.)</th>
        <th scope="col" className="py-2.5 pr-4">Runway / Date</th>
        <th scope="col" className="py-2.5">Status</th>
      </tr>
    </thead>
  );
});

const StockoutRunwayTable = memo(function StockoutRunwayTable({ predictions, records }: { predictions: StockoutPrediction[]; records: InventoryRecord[] }) {
  const recordMap = new Map(records.map((r) => [r.recordId, r]));
  return (
    <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-col gap-4">
      <h2 className="text-lg font-bold text-white flex items-center gap-2"><span aria-hidden="true">📉</span> Predictive Stockout Runway Matrix</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <caption className="sr-only">Predicted stockout dates, burn trends, and confidence across facilities</caption>
          <RunwayTableHead />
          <tbody className="divide-y divide-slate-800/70">
            {predictions.map((p) => <StockoutRow key={p.recordId} p={p} history={recordMap.get(p.recordId)?.consumptionHistory ?? [p.effectiveDailyBurn]} />)}
          </tbody>
        </table>
      </div>
    </div>
  );
});

export const PredictiveDashboard = memo(function PredictiveDashboard({
  facilities, medicines, records, predictions, proposals, kpis, onUpdateRecord,
}: {
  facilities: Facility[]; medicines: MedicineSpec[]; records: InventoryRecord[]; predictions: StockoutPrediction[]; proposals: TransferProposal[];
  kpis: { criticalCount: number; totalWastageUnits: number; potentialSavingsUsd: number; activeProposals: number; unitsSavedByTransfers: number };
  onUpdateRecord: (id: string, patch: Partial<Pick<InventoryRecord, 'stockUnits' | 'dailyConsumption' | 'daysUntilExpiry'>>) => void;
}) {
  return (
    <section aria-label="Predictive Stockout Intelligence Dashboard" className="flex flex-col gap-6 fade-in">
      <KpiGrid kpis={kpis} />
      <FacilityMedicineMatrix facilities={facilities} medicines={medicines} predictions={predictions} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <NetworkFlowSvg facilities={facilities} predictions={predictions} proposals={proposals} />
        <InventoryEditorCard records={records} facilities={facilities} medicines={medicines} onUpdateRecord={onUpdateRecord} />
      </div>
      <StockoutRunwayTable predictions={predictions} records={records} />
    </section>
  );
});
