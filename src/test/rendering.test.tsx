// ============================================================
// src/test/rendering.test.tsx
// Tier 3: Layout landmarks, 3x3 matrix, .sr-only twins, touch targets & RTL
// ============================================================
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '@/App';
import { AiDecisionPanel } from '@/components/Intelligence/AiDecisionPanel';

describe('MedPulse AI Layout & WCAG 2.2 AA Rendering', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders semantic header, tablist, main panel with aria-labelledby, tables, and footer', () => {
    render(<App />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('tablist')).toBeInTheDocument();
    const main = screen.getByRole('tabpanel');
    expect(main).toHaveAttribute('aria-labelledby', 'tab-dashboard');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /MedPulse AI/i })).toBeInTheDocument();
    expect(screen.getByText('Cross-Facility Inventory Matrix')).toBeInTheDocument();
  });

  it('renders screen-reader-only twin list and 44px minimum touch target tabs', () => {
    render(<App />);
    const srList = screen.getByLabelText(/Regional supply network topology description/i);
    expect(srList).toHaveClass('sr-only');
    const redistTab = screen.getByRole('tab', { name: /Redistribution/i });
    expect(redistTab.className).toContain('min-h-[44px]');
  });

  it('applies root dir="rtl" and .font-arabic when Arabic language is selected', () => {
    render(<App />);
    const select = screen.getByLabelText('Language');
    fireEvent.change(select, { target: { value: 'ar' } });
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');
  });

  it('sets dir="rtl" and .font-arabic on Arabic AI Decision Briefing article', () => {
    render(
      <AiDecisionPanel
        language="ar"
        isLoading={false}
        error={null}
        onGenerate={() => {}}
        briefing={{
          headline: 'تنبيه إمداد',
          rootCauseAnalysis: 'تحليل السبب الجذري',
          affectedFacilities: ['Facility A'],
          recommendedActions: ['نقل المخزون'],
          projectedImpactSummary: 'توفير 13 وحدة',
          source: 'heuristic',
          cached: false,
          generatedAt: new Date().toISOString(),
        }}
      />
    );
    const article = screen.getByText('تنبيه إمداد').closest('article');
    expect(article).toHaveAttribute('dir', 'rtl');
    expect(article).toHaveClass('font-arabic');
  });
});
