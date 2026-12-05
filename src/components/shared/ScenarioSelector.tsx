// ============================================================
// src/components/shared/ScenarioSelector.tsx
// Interactive scenario preset switcher & baseline simulation reset
// ============================================================
import { memo } from 'react';
import { SCENARIO_PRESETS } from '@/lib/constants';
import type { ScenarioId, ScenarioPreset } from '@/types';

const ScenarioButton = memo(function ScenarioButton({
  preset,
  isSelected,
  onSelect,
}: {
  preset: ScenarioPreset;
  isSelected: boolean;
  onSelect: (id: ScenarioId) => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={() => onSelect(preset.id)}
      className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
        isSelected ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/40' : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700/70'
      }`}
    >
      {preset.label}
    </button>
  );
});

export const ScenarioSelector = memo(function ScenarioSelector({
  activeScenario, onSelect, onReset,
}: {
  activeScenario: ScenarioId; onSelect: (id: ScenarioId) => void; onReset: () => void;
}) {
  return (
    <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Simulation scenarios">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1">Scenario:</span>
        {SCENARIO_PRESETS.map((p) => <ScenarioButton key={p.id} preset={p} isSelected={p.id === activeScenario} onSelect={onSelect} />)}
      </div>
      <button type="button" onClick={onReset} className="min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-sky-300 border border-sky-500/30 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500">
        ↺ Reset Baseline
      </button>
    </div>
  );
});
