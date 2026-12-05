// ============================================================
// src/components/shared/Sparkline.tsx
// Lightweight native SVG consumption sparkline + .sr-only twin
// ============================================================
import { memo } from 'react';

interface SparklineProps {
  values: number[];
  color: string;
  label: string;
}

function buildSparkGeometry(values: number[]) {
  const safe = values.length > 0 ? values : [0];
  const w = 120;
  const h = 30;
  const max = Math.max(...safe, 1);
  const min = Math.min(...safe, 0);
  const range = max - min || 1;
  const step = w / Math.max(1, safe.length - 1);
  const pts = safe.map((v, i) => ({ x: i * step, y: h - ((v - min) / range) * (h - 6) - 3 }));
  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  return { w, h, min, max, latest: safe[safe.length - 1], pts, pathD };
}

export const Sparkline = memo(function Sparkline({ values, color, label }: SparklineProps) {
  const { w, h, min, max, latest, pts, pathD } = buildSparkGeometry(values);
  return (
    <div className="relative inline-flex items-center">
      <span className="sr-only">{label}: min {min}, max {max}, latest {latest} units per day</span>
      <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true" role="presentation" className="w-28 h-7">
        <path d={pathD} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, idx) => (
          <circle key={idx} cx={p.x} cy={p.y} r={idx === pts.length - 1 ? 2.8 : 1.5} fill={color} />
        ))}
      </svg>
    </div>
  );
});
