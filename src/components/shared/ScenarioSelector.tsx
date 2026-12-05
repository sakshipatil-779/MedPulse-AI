// ============================================================
// src/components/shared/ScenarioSelector.tsx
// Interactive scenario preset switcher & baseline simulation reset
// ============================================================
import { memo } from 'react';
import { SCENARIO_PRESETS } from '@/lib/constants';
import type { ScenarioId } from '@/types';

interface ScenarioSelectorProps {
  activeScenario: ScenarioId;
  onSelect: (id: ScenarioId) => void;
  onReset: () => void;
}

export const ScenarioSelector = memo(function ScenarioSelector({
  activeScenario,
  onSelect,
  onReset,
}: ScenarioSelectorProps) {
  return (
    <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Simulation scenarios">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1">Scenario:</span>
        {SCENARIO_PRESETS.map((preset) => {
          const isSelected = preset.id === activeScenario;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(preset.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[36px] ${
                isSelected
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/40'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700/70'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={onReset}
        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-sky-300 border border-sky-500/30 hover:bg-slate-700 transition-all focus:outline-none focus:ring-2 focus:ring-sky-500 min-h-[36px]"
      >
        ↺ Reset Baseline
      </button>
    </div>
  );
});
