// ============================================================
// src/components/Dashboard/InventoryEditorCard.tsx
// Accessible <fieldset> simulator to adjust stock, burn & expiry live
// Per ACCESSIBILITY.md §5: explicit htmlFor labels & numeric bounds
// ============================================================
import { memo, useState } from 'react';
import type { Facility, InventoryRecord, MedicineSpec } from '@/types';

interface InventoryEditorCardProps {
  records: InventoryRecord[];
  facilities: Facility[];
  medicines: MedicineSpec[];
  onUpdateRecord: (
    recordId: string,
    patch: Partial<Pick<InventoryRecord, 'stockUnits' | 'dailyConsumption' | 'daysUntilExpiry'>>
  ) => void;
}

export const InventoryEditorCard = memo(function InventoryEditorCard({
  records,
  facilities,
  medicines,
  onUpdateRecord,
}: InventoryEditorCardProps) {
  const [selectedId, setSelectedId] = useState<string>(records[0]?.recordId ?? 'REC-A-X');
  const active = records.find((r) => r.recordId === selectedId) ?? records[0];
  const facMap = new Map(facilities.map((f) => [f.facilityId, f.name]));
  const medMap = new Map(medicines.map((m) => [m.medicineId, m.name]));

  if (!active) return null;

  return (
    <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-col gap-4">
      <h2 className="text-lg font-bold text-white flex items-center gap-2">
        <span aria-hidden="true">🎛️</span> Interactive Supply Telemetry Simulator
      </h2>

      <div className="flex flex-col gap-1">
        <label htmlFor="select-record" className="text-xs text-slate-400 font-medium">
          Select Facility &amp; Medicine Batch
        </label>
        <select
          id="select-record"
          value={active.recordId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="bg-slate-800 border border-slate-600/60 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {records.map((r) => (
            <option key={r.recordId} value={r.recordId}>
              {facMap.get(r.facilityId) ?? r.facilityId} — {medMap.get(r.medicineId) ?? r.medicineId} ({r.stockUnits}u)
            </option>
          ))}
        </select>
      </div>

      <fieldset className="border border-slate-600/40 rounded-xl p-4 bg-slate-800/40 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <legend className="text-xs font-semibold text-emerald-400 px-2">Batch Parameters ({active.batchCode})</legend>

        <div className="flex flex-col gap-1">
          <label htmlFor="edit-stock-units" className="text-xs text-slate-300 font-medium">
            Current Stock (units)
          </label>
          <input
            id="edit-stock-units"
            type="number"
            min={0}
            max={50000}
            step={1}
            value={active.stockUnits}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val) && val >= 0) onUpdateRecord(active.recordId, { stockUnits: val });
            }}
            className="bg-slate-700/60 border border-slate-600/50 rounded-lg px-3 py-1.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="edit-daily-burn" className="text-xs text-slate-300 font-medium">
            Daily Burn (units/day)
          </label>
          <input
            id="edit-daily-burn"
            type="number"
            min={0.25}
            max={5000}
            step={0.25}
            value={active.dailyConsumption}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val) && val >= 0.25) onUpdateRecord(active.recordId, { dailyConsumption: val });
            }}
            className="bg-slate-700/60 border border-slate-600/50 rounded-lg px-3 py-1.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="edit-expiry-days" className="text-xs text-slate-300 font-medium">
            Days Until Expiry
          </label>
          <input
            id="edit-expiry-days"
            type="number"
            min={1}
            max={1095}
            step={1}
            value={active.daysUntilExpiry}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val) && val >= 1) onUpdateRecord(active.recordId, { daysUntilExpiry: val });
            }}
            className="bg-slate-700/60 border border-slate-600/50 rounded-lg px-3 py-1.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </fieldset>
    </div>
  );
});
