// ============================================================
// src/components/Layout/AppHeader.tsx
// Sticky dark-stadium header, MedPulse AI brand, RTL language switcher & tablist
// ============================================================
import { memo } from 'react';
import { SUPPORTED_LANGUAGES, UI_COPY } from '@/lib/constants';
import { TabId, type SupportedLanguage } from '@/types';

interface AppHeaderProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  language: SupportedLanguage;
  onSelectLanguage: (lang: SupportedLanguage) => void;
  criticalCount: number;
}

const TABS: { id: TabId; icon: string; label: string }[] = [
  { id: TabId.Dashboard, icon: '📊', label: 'Stockout Forecast' },
  { id: TabId.Expiry, icon: '⏳', label: 'Expiry Risk' },
  { id: TabId.Redistribution, icon: '🚚', label: 'Redistribution' },
  { id: TabId.Procurement, icon: '📦', label: 'Procurement' },
  { id: TabId.Intelligence, icon: '🧠', label: 'AI Decision Brief' },
];

export const AppHeader = memo(function AppHeader({
  activeTab,
  onSelectTab,
  language,
  onSelectLanguage,
  criticalCount,
}: AppHeaderProps) {
  const copy = UI_COPY[language];
  return (
    <header
      aria-label="MedPulse AI application header"
      className="sticky top-0 z-40 bg-[#020817]/95 backdrop-blur border-b border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 pt-3 pb-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-sky-500 flex items-center justify-center text-white font-black shadow-lg shadow-emerald-900/40" aria-hidden="true">
            M+
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black text-white leading-tight">MedPulse AI</h1>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-900/50 text-emerald-300 border border-emerald-500/40">
                LIVE TELEMETRY
              </span>
              {criticalCount > 0 && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-900/60 text-red-300 border border-red-500/50">
                  {criticalCount} AT RISK
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">{copy.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="language-selector" className="text-xs text-slate-400 font-medium">
            Language
          </label>
          <select
            id="language-selector"
            value={language}
            onChange={(e) => onSelectLanguage(e.target.value as SupportedLanguage)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <nav aria-label="Main navigation tabs" className="max-w-7xl mx-auto px-4">
        <div role="tablist" aria-label="MedPulse supply intelligence panels" className="flex gap-1 overflow-x-auto pb-0.5">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls="main-panel"
                onClick={() => onSelectTab(tab.id)}
                className={`relative flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-t-lg transition-all whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-inset ${
                  isActive
                    ? 'text-white bg-slate-800/70 border-b-2 border-emerald-500'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
                }`}
              >
                <span aria-hidden="true">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
});
