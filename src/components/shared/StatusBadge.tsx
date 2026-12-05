// ============================================================
// src/components/shared/StatusBadge.tsx
// Color-independent risk indicator badge (icon + text + border)
// Per ACCESSIBILITY.md §7: never communicate status by color alone
// ============================================================
import { memo } from 'react';
import { RiskLevel } from '@/types';

const BADGE_STYLES: Record<RiskLevel, { classes: string; icon: string; label: string }> = {
  [RiskLevel.Critical]: {
    classes: 'bg-red-900/60 text-red-300 border-red-500/60',
    icon: '🚨',
    label: 'Critical',
  },
  [RiskLevel.High]: {
    classes: 'bg-orange-900/50 text-orange-300 border-orange-500/50',
    icon: '⚠️',
    label: 'High Risk',
  },
  [RiskLevel.Moderate]: {
    classes: 'bg-amber-900/40 text-amber-300 border-amber-500/50',
    icon: '⏳',
    label: 'Moderate',
  },
  [RiskLevel.Healthy]: {
    classes: 'bg-emerald-900/40 text-emerald-300 border-emerald-500/40',
    icon: '✅',
    label: 'Healthy',
  },
};

export const StatusBadge = memo(function StatusBadge({ level, suffix }: { level: RiskLevel; suffix?: string }) {
  const style = BADGE_STYLES[level];
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full border ${style.classes}`}>
      <span aria-hidden="true">{style.icon}</span>
      <span>{suffix ? `${style.label} · ${suffix}` : style.label}</span>
    </span>
  );
});
