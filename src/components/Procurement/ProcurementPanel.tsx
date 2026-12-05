// ============================================================
// src/components/Procurement/ProcurementPanel.tsx
// Intelligent Procurement Planning: net-of-transfer ROP & purchase orders
// ============================================================
import { memo } from 'react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import type { ProcurementRecommendation } from '@/types';

export const ProcurementPanel = memo(function ProcurementPanel({
  recommendations,
}: {
  recommendations: ProcurementRecommendation[];
}) {
  const ordersNeeded = recommendations.filter((r) => r.recommendedOrderUnits > 0);
  const totalBudget = ordersNeeded.reduce((sum, r) => sum + r.estimatedCostUsd, 0);

  return (
    <section aria-label="Intelligent Procurement Planning" className="flex flex-col gap-5 fade-in">
      <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span aria-hidden="true">📦</span> Intelligent Procurement Planner (Net of Transfers)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Computes supplier Reorder Points using lead times and post-redistribution effective stock to prevent over-ordering.
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400">Recommended External Spend</p>
          <p className="text-xl font-black text-sky-400">${totalBudget.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-700/70 text-xs text-slate-400 uppercase">
              <th className="py-2.5 pr-4">Facility</th>
              <th className="py-2.5 pr-4">Medicine</th>
              <th className="py-2.5 pr-4">Current / Net Transfer</th>
              <th className="py-2.5 pr-4">Reorder Point</th>
              <th className="py-2.5 pr-4">Order Qty</th>
              <th className="py-2.5 pr-4">Lead Time</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5">AI Rationale</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {recommendations.map((rec) => (
              <tr key={`${rec.facilityId}-${rec.medicineId}`} className="hover:bg-slate-800/30">
                <td className="py-3 pr-4 font-semibold text-white">{rec.facilityName}</td>
                <td className="py-3 pr-4 text-slate-200">{rec.medicineName}</td>
                <td className="py-3 pr-4 text-slate-300">
                  {rec.currentStock}u ({rec.netInboundUnits >= 0 ? `+${rec.netInboundUnits}` : rec.netInboundUnits}u)
                </td>
                <td className="py-3 pr-4 text-slate-300">{rec.reorderPointUnits}u</td>
                <td className="py-3 pr-4 font-bold text-sky-300">{rec.recommendedOrderUnits}u</td>
                <td className="py-3 pr-4 text-slate-300">{rec.leadTimeDays}d</td>
                <td className="py-3 pr-4">
                  <StatusBadge level={rec.urgency} />
                </td>
                <td className="py-3 text-xs text-slate-300 max-w-xs">{rec.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
});
