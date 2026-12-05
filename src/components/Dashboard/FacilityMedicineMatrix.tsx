// ============================================================
// src/components/Dashboard/FacilityMedicineMatrix.tsx
// 3x3 Cross-Facility Medicine Inventory Matrix (Section 4 Scenario View)
// ============================================================
import { memo } from 'react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import type { Facility, MedicineSpec, StockoutPrediction } from '@/types';

const MatrixCell = memo(function MatrixCell({ prediction }: { prediction: StockoutPrediction | undefined }) {
  if (!prediction) return <td className="py-3 pr-4 text-slate-400">—</td>;
  return (
    <td className="py-3 pr-4">
      <div className="flex flex-col gap-1">
        <span className="font-bold text-white">{prediction.stockUnits} units</span>
        <StatusBadge level={prediction.riskLevel} suffix={`${prediction.daysUntilStockout}d`} />
      </div>
    </td>
  );
});

const MatrixTableHead = memo(function MatrixTableHead({ facilities }: { facilities: Facility[] }) {
  return (
    <thead>
      <tr className="border-b border-slate-700/70 text-xs text-slate-400 uppercase">
        <th scope="col" className="py-2.5 pr-4">Medicine</th>
        {facilities.map((f) => <th key={f.facilityId} scope="col" className="py-2.5 pr-4">{f.name}</th>)}
      </tr>
    </thead>
  );
});

const MatrixRow = memo(function MatrixRow({ med, facilities, predMap }: { med: MedicineSpec; facilities: Facility[]; predMap: Map<string, StockoutPrediction> }) {
  return (
    <tr className="hover:bg-slate-800/30">
      <td className="py-3 pr-4 font-semibold text-white">{med.name}</td>
      {facilities.map((f) => <MatrixCell key={f.facilityId} prediction={predMap.get(`${med.medicineId}-${f.facilityId}`)} />)}
    </tr>
  );
});

export const FacilityMedicineMatrix = memo(function FacilityMedicineMatrix({
  facilities, medicines, predictions,
}: {
  facilities: Facility[]; medicines: MedicineSpec[]; predictions: StockoutPrediction[];
}) {
  const predMap = new Map(predictions.map((p) => [`${p.medicineId}-${p.facilityId}`, p]));
  return (
    <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-col gap-3">
      <h2 className="text-lg font-bold text-white flex items-center gap-2"><span aria-hidden="true">🏥</span> Cross-Facility Inventory Matrix</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <caption className="sr-only">Medicine stock levels and days-of-supply across facilities</caption>
          <MatrixTableHead facilities={facilities} />
          <tbody className="divide-y divide-slate-800/70">
            {medicines.map((med) => <MatrixRow key={med.medicineId} med={med} facilities={facilities} predMap={predMap} />)}
          </tbody>
        </table>
      </div>
    </div>
  );
});
