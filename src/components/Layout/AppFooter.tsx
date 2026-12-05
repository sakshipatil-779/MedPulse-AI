// ============================================================
// src/components/Layout/AppFooter.tsx
// Semantic footer with compliance & zero-trust status metadata
// ============================================================
import { memo } from 'react';

export const AppFooter = memo(function AppFooter() {
  return (
    <footer aria-label="Application footer" className="border-t border-slate-800/80 bg-[#020817] mt-10 py-5 px-4">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <p>
          <strong className="text-slate-200">MedPulse AI</strong> · Predictive Healthcare Supply Intelligence Platform
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-emerald-400">
            WCAG 2.2 AA
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-sky-400">
            Zero-Trust AI Gateway
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
            Simulated Decision Workflow
          </span>
        </div>
      </div>
    </footer>
  );
});
