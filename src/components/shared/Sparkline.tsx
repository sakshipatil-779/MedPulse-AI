// ============================================================
// src/components/shared/Sparkline.tsx
// Lightweight native SVG consumption sparkline + .sr-only twin
// Per EFFICIENCY.md: zero Chart.js/Recharts dependency
// ============================================================
import { memo } from 'react';

interface SparklineProps {
  values: number[];
  color: string;
  label: string;
}

export const Sparkline = memo(function Sparkline({ values, color, label }: SparklineProps) {
  const safeValues = values.length > 0 ? values : [0];
  const width = 120;
  const height = 30;
  const max = Math.max(...safeValues, 1);
  const min = Math.min(...safeValues, 0);
  const range = max - min || 1;
  const step = width / Math.max(1, safeValues.length - 1);
  const points = safeValues.map((v, i) => ({
    x: i * step,
    y: height - ((v - min) / range) * (height - 6) - 3,
  }));
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const latest = safeValues[safeValues.length - 1];

  return (
    <div className="relative inline-flex items-center">
      <span className="sr-only">
        {label}: min {min}, max {max}, latest {latest} units per day
      </span>
      <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" role="presentation" className="w-28 h-7">
        <path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, idx) => (
          <circle key={idx} cx={p.x} cy={p.y} r={idx === points.length - 1 ? 2.8 : 1.5} fill={color} />
        ))}
      </svg>
    </div>
  );
});
