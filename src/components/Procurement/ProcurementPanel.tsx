// ============================================================
// src/components/Procurement/ProcurementPanel.tsx
// Intelligent Procurement Planning: trend burn, demand & lead-time ROP
// ============================================================
import { memo } from 'react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import type { ProcurementRecommendation } from '@/types';

const ProcurementHeader = memo(function ProcurementHeader({ totalBudget }: { totalBudget: number }) {
  return (
    <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold text-white flex items-center gap-2"><span aria-hidden="true">📦</span> Intelligent Procurement Planner (Net of Transfers)</h2>
        <p className="text-xs text-slate-400 mt-1">Calculates purchase orders from consumption trends, 30-day expected demand, post-transfer stock, and supplier lead times.</p>
      </div>
      <div className="text-right">
        <p className="text-xs text-slate-400">Recommended External Spend</p>
        <p className="text-xl font-black text-sky-400">${totalBudget.toFixed(2)}</p>
      </div>
    </div>
  );
});

const ProcurementRow = memo(function ProcurementRow({ rec }: { rec: ProcurementRecommendation }) {
  return (
    <tr className="hover:bg-slate-800/30">
      <td className="py-3 pr-4 font-semibold text-white">{rec.facilityName}</td>
      <td className="py-3 pr-4 text-slate-200">{rec.medicineName}</td>
      <td className="py-3 pr-4 text-slate-300">{rec.currentStock}u ({rec.netInboundUnits >= 0 ? `+${rec.netInboundUnits}` : rec.netInboundUnits}u)</td>
      <td className="py-3 pr-4 text-slate-300">{rec.expectedDemandUnits}u <span className="text-xs text-slate-400">({rec.effectiveDailyBurn}/d)</span></td>
      <td className="py-3 pr-4 text-slate-300">{rec.reorderPointUnits}u ({rec.leadTimeDays}d)</td>
      <td className="py-3 pr-4 font-bold text-sky-300">{rec.recommendedOrderUnits}u</td>
      <td className="py-3 pr-4"><StatusBadge level={rec.urgency} /></td>
      <td className="py-3 text-xs text-slate-300 max-w-xs">{rec.reason}</td>
    </tr>
  );
});

const ProcurementTableHead = memo(function ProcurementTableHead() {
  return (
    <thead>
      <tr className="border-b border-slate-700/70 text-xs text-slate-400 uppercase">
        <th scope="col" className="py-2.5 pr-4">Facility</th>
        <th scope="col" className="py-2.5 pr-4">Medicine</th>
        <th scope="col" className="py-2.5 pr-4">Stock / Transfer</th>
        <th scope="col" className="py-2.5 pr-4">30d Demand</th>
        <th scope="col" className="py-2.5 pr-4">ROP / Lead</th>
        <th scope="col" className="py-2.5 pr-4">Order Qty</th>
        <th scope="col" className="py-2.5 pr-4">Status</th>
        <th scope="col" className="py-2.5">Rationale</th>
      </tr>
    </thead>
  );
});

export const ProcurementPanel = memo(function ProcurementPanel({ recommendations }: { recommendations: ProcurementRecommendation[] }) {
  const totalBudget = recommendations.filter((r) => r.recommendedOrderUnits > 0).reduce((s, r) => s + r.estimatedCostUsd, 0);
  return (
    <section aria-label="Intelligent Procurement Planning" className="flex flex-col gap-5 fade-in">
      <ProcurementHeader totalBudget={totalBudget} />
      <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <caption className="sr-only">Procurement purchase recommendations net of inter-facility transfers</caption>
          <ProcurementTableHead />
          <tbody className="divide-y divide-slate-800/70">
            {recommendations.map((rec) => <ProcurementRow key={`${rec.facilityId}-${rec.medicineId}`} rec={rec} />)}
          </tbody>
        </table>
      </div>
    </section>
  );
});
