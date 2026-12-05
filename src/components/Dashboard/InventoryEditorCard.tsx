// ============================================================
// src/components/Dashboard/InventoryEditorCard.tsx
// Accessible <fieldset> simulator with 44px touch targets
// ============================================================
import { memo, useState } from 'react';
import type { Facility, InventoryRecord, MedicineSpec } from '@/types';

const NumberField = memo(function NumberField({
  id, label, value, min, max, step, onChange,
}: {
  id: string; label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs text-slate-300 font-medium">{label}</label>
      <input
        id={id} type="number" min={min} max={max} step={step} value={value}
        onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n) && n >= min) onChange(n); }}
        className="min-h-[44px] bg-slate-700/60 border border-slate-600/50 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
    </div>
  );
});

const RecordSelector = memo(function RecordSelector({
  records, selectedId, facilities, medicines, onSelect,
}: {
  records: InventoryRecord[]; selectedId: string; facilities: Facility[]; medicines: MedicineSpec[]; onSelect: (id: string) => void;
}) {
  const facMap = new Map(facilities.map((f) => [f.facilityId, f.name]));
  const medMap = new Map(medicines.map((m) => [m.medicineId, m.name]));
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="select-record" className="text-xs text-slate-400 font-medium">Select Facility &amp; Medicine Batch</label>
      <select
        id="select-record" value={selectedId} onChange={(e) => onSelect(e.target.value)}
        className="min-h-[44px] bg-slate-800 border border-slate-600/60 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        {records.map((r) => (
          <option key={r.recordId} value={r.recordId}>
            {facMap.get(r.facilityId) ?? r.facilityId} — {medMap.get(r.medicineId) ?? r.medicineId} ({r.stockUnits}u)
          </option>
        ))}
      </select>
    </div>
  );
});

export const InventoryEditorCard = memo(function InventoryEditorCard({
  records, facilities, medicines, onUpdateRecord,
}: {
  records: InventoryRecord[]; facilities: Facility[]; medicines: MedicineSpec[];
  onUpdateRecord: (id: string, patch: Partial<Pick<InventoryRecord, 'stockUnits' | 'dailyConsumption' | 'daysUntilExpiry'>>) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(records[0]?.recordId ?? 'REC-A-X');
  const active = records.find((r) => r.recordId === selectedId) ?? records[0];
  if (!active) return null;
  return (
    <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-col gap-4">
      <h2 className="text-lg font-bold text-white flex items-center gap-2"><span aria-hidden="true">🎛️</span> Interactive Supply Telemetry Simulator</h2>
      <RecordSelector records={records} selectedId={active.recordId} facilities={facilities} medicines={medicines} onSelect={setSelectedId} />
      <fieldset className="border border-slate-600/40 rounded-xl p-4 bg-slate-800/40 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <legend className="text-xs font-semibold text-emerald-400 px-2">Batch Parameters ({active.batchCode})</legend>
        <NumberField id="edit-stock-units" label="Current Stock (units)" value={active.stockUnits} min={0} max={50000} step={1} onChange={(v) => onUpdateRecord(active.recordId, { stockUnits: v })} />
        <NumberField id="edit-daily-burn" label="Daily Burn (units/day)" value={active.dailyConsumption} min={0.25} max={5000} step={0.25} onChange={(v) => onUpdateRecord(active.recordId, { dailyConsumption: v })} />
        <NumberField id="edit-expiry-days" label="Days Until Expiry" value={active.daysUntilExpiry} min={1} max={1095} step={1} onChange={(v) => onUpdateRecord(active.recordId, { daysUntilExpiry: v })} />
      </fieldset>
    </div>
  );
});
