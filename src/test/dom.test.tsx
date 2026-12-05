// ============================================================
// src/test/dom.test.tsx
// Tier 4: User interactions (tabs, stock editing, transfer approval)
// ============================================================
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '@/App';

describe('MedPulse AI Interactive User Flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('switches across tabs and executes a recommended stock transfer', () => {
    render(<App />);
    const redistTab = screen.getByRole('tab', { name: /Redistribution/i });
    fireEvent.click(redistTab);

    expect(screen.getByText(/Smart Resource Redistribution Engine/i)).toBeInTheDocument();
    const approveButtons = screen.getAllByRole('button', { name: /Approve & Execute Transfer/i });
    expect(approveButtons.length).toBeGreaterThan(0);

    fireEvent.click(approveButtons[0]);
    expect(screen.getByText(/1 Approved This Session/i)).toBeInTheDocument();
  });

  it('updates telemetry live when editing current stock units', () => {
    render(<App />);
    const stockInput = screen.getByLabelText(/Current Stock \(units\)/i);
    fireEvent.change(stockInput, { target: { value: '50' } });
    expect((stockInput as HTMLInputElement).value).toBe('50');
  });

  it('switches to Expiry Risk and Procurement tabs cleanly', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: /Expiry Risk/i }));
    expect(screen.getByText(/Expiry Wastage Projection/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Procurement/i }));
    expect(screen.getByText(/Intelligent Procurement Planner/i)).toBeInTheDocument();
  });

  it('requests and displays AI Decision Briefing via backend API wrapper', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        headline: 'Supply Risk: Facility A Medicine X',
        rootCauseAnalysis: 'Facility B has expiring surplus.',
        affectedFacilities: ['Facility A (Metro General)'],
        recommendedActions: ['Transfer 13u from Facility B to Facility A'],
        projectedImpactSummary: '13 units rescued.',
        source: 'heuristic',
        cached: false,
        generatedAt: new Date().toISOString(),
      }),
    });
    vi.stubGlobal('fetch', mockFetch);

    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: /AI Decision Brief/i }));
    fireEvent.click(screen.getByRole('button', { name: /Generate AI Decision Briefing/i }));

    await waitFor(() => {
      expect(screen.getByText('Supply Risk: Facility A Medicine X')).toBeInTheDocument();
    });
    vi.unstubAllGlobals();
  });
});
