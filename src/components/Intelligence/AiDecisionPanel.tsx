// ============================================================
// src/components/Intelligence/AiDecisionPanel.tsx
// AI Decision Intelligence with instant baseline synthesis & Gemini upgrade
// ============================================================
import { memo, useState } from 'react';
import { SUPPORTED_LANGUAGES, UI_COPY } from '@/lib/constants';
import type { AiDecisionBriefing, SupportedLanguage } from '@/types';

const PromptControlBox = memo(function PromptControlBox({
  question, isLoading, label, onChange, onGenerate,
}: {
  question: string; isLoading: boolean; label: string; onChange: (q: string) => void; onGenerate: () => void;
}) {
  return (
    <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5 flex flex-col gap-4">
      <h2 className="text-lg font-bold text-white flex items-center gap-2"><span aria-hidden="true">🧠</span> AI Decision Intelligence &amp; Root-Cause Briefing</h2>
      <div className="flex flex-col gap-1">
        <label htmlFor="ai-focus-question" className="text-xs text-slate-400 font-medium">Optional Supply-Chain Question (e.g. cold-chain risk, procurement delay)</label>
        <input
          id="ai-focus-question" type="text" maxLength={280} value={question} onChange={(e) => onChange(e.target.value)}
          placeholder="Why is Facility A running out of Medicine X and how can we prevent wastage?"
          className="min-h-[44px] bg-slate-800/80 border border-slate-600/60 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>
      <button
        type="button" disabled={isLoading} onClick={onGenerate}
        className="min-h-[44px] w-full py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-500 hover:to-teal-500 transition-all shadow-lg disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        {isLoading ? 'Analyzing facility telemetry…' : `✨ ${label}`}
      </button>
    </div>
  );
});

const BriefingSections = memo(function BriefingSections({ facilities, actions }: { facilities: string[]; actions: string[] }) {
  return (
    <>
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Affected Facilities</h4>
        <div className="flex flex-wrap gap-2">
          {facilities.map((fac) => (
            <span key={fac} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-red-900/40 text-red-200 border border-red-500/40">{fac}</span>
          ))}
        </div>
      </div>
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Recommended Actions</h4>
        <ul className="list-disc list-inside space-y-1 text-sm text-slate-200">
          {actions.map((act, idx) => <li key={idx}>{act}</li>)}
        </ul>
      </div>
    </>
  );
});

const BriefingArticle = memo(function BriefingArticle({ briefing, dir, isRtl }: { briefing: AiDecisionBriefing; dir: 'ltr' | 'rtl'; isRtl: boolean }) {
  return (
    <article dir={dir} className={`glass-card p-6 flex flex-col gap-4 ${isRtl ? 'font-arabic text-right' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-emerald-300">{briefing.headline}</h3>
        <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-sky-300 border border-sky-500/30">
          Engine: {briefing.source.toUpperCase()} {briefing.cached ? '· Cached (<10ms)' : ''}
        </span>
      </div>
      <p className="text-sm text-slate-200 leading-relaxed">{briefing.rootCauseAnalysis}</p>
      <BriefingSections facilities={briefing.affectedFacilities} actions={briefing.recommendedActions} />
      <p className="text-xs font-semibold text-emerald-400 border-t border-slate-800 pt-3">Projected Impact: {briefing.projectedImpactSummary}</p>
    </article>
  );
});

export const AiDecisionPanel = memo(function AiDecisionPanel({
  language, briefing, isLoading, error, onGenerate,
}: {
  language: SupportedLanguage; briefing: AiDecisionBriefing | null; isLoading: boolean; error: string | null; onGenerate: (q: string) => void;
}) {
  const [question, setQuestion] = useState('');
  const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0];
  const copy = UI_COPY[language];
  return (
    <section aria-label="AI Decision Intelligence" className="flex flex-col gap-5 fade-in">
      <PromptControlBox question={question} isLoading={isLoading} label={copy.generateBrief} onChange={setQuestion} onGenerate={() => onGenerate(question)} />
      <div aria-live="polite" aria-busy={isLoading}>
        {error && <div className="bg-amber-900/40 border border-amber-500/50 rounded-xl p-4 text-amber-200 text-sm mb-4">⚠️ {error}</div>}
        {briefing && <BriefingArticle briefing={briefing} dir={langMeta.dir} isRtl={langMeta.dir === 'rtl'} />}
      </div>
    </section>
  );
});
