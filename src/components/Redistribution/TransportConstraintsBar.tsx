// ============================================================
// src/components/Redistribution/TransportConstraintsBar.tsx
// Configurable transit distance, hours, cold-chain fleet & authorizing role
// ============================================================
import { memo } from 'react';
import type { TransportConstraints } from '@/types';

const ConstraintInput = memo(function ConstraintInput({
  id, label, value, min, max, step, onChange,
}: {
  id: string; label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs text-slate-300 font-medium">{label}</label>
      <input
        id={id} type="number" min={min} max={max} step={step} value={value}
        onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v) && v >= min) onChange(v); }}
        className="min-h-[44px] bg-slate-800 border border-slate-600/60 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
    </div>
  );
});

const RoleSelector = memo(function RoleSelector({ role, onChange }: { role: string; onChange: (r: string) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="authorizing-role" className="text-xs text-slate-300 font-medium">Authorized Personnel</label>
      <select
        id="authorizing-role" value={role} onChange={(e) => onChange(e.target.value)}
        className="min-h-[44px] bg-slate-800 border border-slate-600/60 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        <option value="Regional Pharmacy Director">Regional Pharmacy Director</option>
        <option value="Chief Medical Supply Officer">Chief Medical Supply Officer</option>
        <option value="Hospital Logistics Coordinator">Hospital Logistics Coordinator</option>
      </select>
    </div>
  );
});

export const TransportConstraintsBar = memo(function TransportConstraintsBar({
  constraints, authorizingRole, onUpdateConstraints, onChangeRole,
}: {
  constraints: TransportConstraints; authorizingRole: string;
  onUpdateConstraints: (p: Partial<TransportConstraints>) => void; onChangeRole: (r: string) => void;
}) {
  const active = constraints.coldChainFleetAvailable;
  return (
    <fieldset className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <legend className="text-xs font-semibold text-emerald-400 px-2">Transport Constraints &amp; Authorization</legend>
      <ConstraintInput id="max-distance-km" label="Max Distance (km)" value={constraints.maxDistanceKm} min={10} max={500} step={5} onChange={(v) => onUpdateConstraints({ maxDistanceKm: v })} />
      <ConstraintInput id="max-transit-hours" label="Max Transit (hours)" value={constraints.maxTransitHours} min={1} max={48} step={0.5} onChange={(v) => onUpdateConstraints({ maxTransitHours: v })} />
      <RoleSelector role={authorizingRole} onChange={onChangeRole} />
      <div className="flex items-end">
        <button
          type="button" aria-pressed={active} onClick={() => onUpdateConstraints({ coldChainFleetAvailable: !active })}
          className={`min-h-[44px] w-full px-3 py-2 rounded-lg text-xs font-semibold border transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 ${active ? 'bg-emerald-900/50 text-emerald-300 border-emerald-500/50' : 'bg-slate-800 text-slate-300 border-slate-600'}`}
        >
          {active ? '❄️ Cold-Chain Fleet Active' : '🚫 Cold-Chain Fleet Offline'}
        </button>
      </div>
    </fieldset>
  );
});
