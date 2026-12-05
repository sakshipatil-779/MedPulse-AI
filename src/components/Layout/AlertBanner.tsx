// ============================================================
// src/components/Layout/AlertBanner.tsx
// Assertive ARIA live region for urgent predicted medicine stockouts
// ============================================================
import { memo } from 'react';
import type { StockoutPrediction } from '@/types';

const AlertActions = memo(function AlertActions({ onGo, onDismiss }: { onGo: () => void; onDismiss: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button" onClick={onGo}
        className="min-h-[44px] px-4 py-2 rounded-lg text-xs font-bold bg-red-600 text-white hover:bg-red-500 transition-all focus:outline-none focus:ring-2 focus:ring-red-400"
      >
        View Transfer Proposals
      </button>
      <button
        type="button" onClick={onDismiss} aria-label="Dismiss stockout alert"
        className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800/80 text-slate-300 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400"
      >
        Dismiss
      </button>
    </div>
  );
});

export const AlertBanner = memo(function AlertBanner({
  criticalPrediction, dismissed, onDismiss, onGoToRedistribution,
}: {
  criticalPrediction: StockoutPrediction | undefined; dismissed: boolean; onDismiss: () => void; onGoToRedistribution: () => void;
}) {
  if (!criticalPrediction || dismissed) return null;
  return (
    <div role="alert" aria-live="assertive" aria-atomic="true" className="bg-red-950/80 border border-red-500/60 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg">
      <div className="flex items-center gap-3">
        <span className="text-xl animate-pulse" aria-hidden="true">🚨</span>
        <div>
          <p className="text-sm font-bold text-red-200">Imminent Stockout: {criticalPrediction.facilityName} · {criticalPrediction.medicineName}</p>
          <p className="text-xs text-red-300">
            {criticalPrediction.stockUnits}u left ({criticalPrediction.daysUntilStockout}d until {criticalPrediction.predictedStockoutDate}). Redistribution ready.
          </p>
        </div>
      </div>
      <AlertActions onGo={onGoToRedistribution} onDismiss={onDismiss} />
    </div>
  );
});
