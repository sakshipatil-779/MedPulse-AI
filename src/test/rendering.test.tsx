// ============================================================
// src/test/rendering.test.tsx
// Tier 3: Component rendering, WCAG landmarks, .sr-only twins & RTL
// ============================================================
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '@/App';
import { AiDecisionPanel } from '@/components/Intelligence/AiDecisionPanel';

describe('MedPulse AI Layout & Accessibility Rendering', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders semantic header, nav tablist, main panel, and footer', () => {
    render(<App />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('tablist')).toBeInTheDocument();
    expect(screen.getByRole('tabpanel')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /MedPulse AI/i })).toBeInTheDocument();
  });

  it('renders screen-reader-only twin list for the regional network SVG', () => {
    render(<App />);
    const srList = screen.getByLabelText(/Regional supply network topology description/i);
    expect(srList).toHaveClass('sr-only');
  });

  it('sets dir="rtl" and .font-arabic when Arabic language briefing is rendered', () => {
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
