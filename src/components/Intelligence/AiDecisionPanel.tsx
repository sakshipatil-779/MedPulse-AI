// ============================================================
// src/components/Intelligence/AiDecisionPanel.tsx
// AI Decision Intelligence panel with RTL support & aria-live polite state
// ============================================================
import { memo, useState } from 'react';
import { SUPPORTED_LANGUAGES, UI_COPY } from '@/lib/constants';
import type { AiDecisionBriefing, SupportedLanguage } from '@/types';

interface AiDecisionPanelProps {
  language: SupportedLanguage;
  briefing: AiDecisionBriefing | null;
  isLoading: boolean;
  error: string | null;
  onGenerate: (focusQuestion: string) => void;
}

export const AiDecisionPanel = memo(function AiDecisionPanel({
  language,
  briefing,
  isLoading,
  error,
  onGenerate,
}: AiDecisionPanelProps) {
  const [question, setQuestion] = useState('');
  const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0];
  const copy = UI_COPY[language];
  const isRtl = langMeta.dir === 'rtl';

  return (
    <section aria-label="AI Decision Intelligence" className="flex flex-col gap-5 fade-in">
      <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-col gap-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <span aria-hidden="true">🧠</span> AI Decision Intelligence &amp; Root-Cause Briefing
        </h2>
        <div className="flex flex-col gap-1">
          <label htmlFor="ai-focus-question" className="text-xs text-slate-400 font-medium">
            Optional Supply-Chain Question (e.g. cold-chain risk, procurement delay)
          </label>
          <input
            id="ai-focus-question"
            type="text"
            maxLength={280}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Why is Facility A running out of Medicine X and how can we prevent wastage?"
            className="bg-slate-800/80 border border-slate-600/60 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <button
          type="button"
          disabled={isLoading}
          onClick={() => onGenerate(question)}
          className="w-full py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-500 hover:to-teal-500 transition-all shadow-lg shadow-emerald-900/30 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" aria-hidden="true" />
              Analyzing facility telemetry…
            </span>
          ) : (
            `✨ ${copy.generateBrief}`
          )}
        </button>
      </div>

      <div aria-live="polite" aria-busy={isLoading}>
        {error && (
          <div className="bg-red-900/40 border border-red-500/50 rounded-xl p-4 text-red-200 text-sm">
            ⚠️ {error}
          </div>
        )}

        {!briefing && !isLoading && !error && (
          <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-8 text-center text-slate-400 text-sm">
            Click <strong>{copy.generateBrief}</strong> to synthesize root causes, affected facilities, and prioritized transfer or procurement actions.
          </div>
        )}

        {briefing && (
          <article
            dir={langMeta.dir}
            className={`glass-card p-6 flex flex-col gap-4 ${isRtl ? 'font-arabic text-right' : ''}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-emerald-300">{briefing.headline}</h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-sky-300 border border-sky-500/30">
                Engine: {briefing.source.toUpperCase()} {briefing.cached ? '· Cached (<10ms)' : ''}
              </span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{briefing.rootCauseAnalysis}</p>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Affected Facilities</h4>
              <div className="flex flex-wrap gap-2">
                {briefing.affectedFacilities.map((fac) => (
                  <span key={fac} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-red-900/40 text-red-200 border border-red-500/40">
                    {fac}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Recommended Actions</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-slate-200">
                {briefing.recommendedActions.map((act, idx) => (
                  <li key={idx}>{act}</li>
                ))}
              </ul>
            </div>
            <p className="text-xs font-semibold text-emerald-400 border-t border-slate-800 pt-3">
              Projected Impact: {briefing.projectedImpactSummary}
            </p>
          </article>
        )}
      </div>
    </section>
  );
});
