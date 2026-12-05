// ============================================================
// src/test/dom.test.tsx
// Tier 4: User interactions (tabs, constraints, transfer sign-off, AI brief)
// ============================================================
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '@/App';

describe('MedPulse AI Interactive User Flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('executes a transfer proposal with authorized personnel audit log', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: /Redistribution/i }));
    expect(screen.getByText(/Smart Resource Redistribution Engine/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Authorized Personnel/i), {
      target: { value: 'Chief Medical Supply Officer' },
    });
    const approveButtons = screen.getAllByRole('button', { name: /Approve & Execute Transfer/i });
    fireEvent.click(approveButtons[0]);

    expect(screen.getByText(/1 Approved This Session/i)).toBeInTheDocument();
    expect(screen.getByText(/Authorized Dispatch Audit Log/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Chief Medical Supply Officer/i).length).toBeGreaterThan(1);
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

  it('shows immediate local decision brief and updates from backend API on click', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        headline: 'Gemini Risk: Facility A Medicine X',
        rootCauseAnalysis: 'Facility B has expiring surplus.',
        affectedFacilities: ['Facility A (Metro General)'],
        recommendedActions: ['Transfer 13u from Facility B to Facility A'],
        projectedImpactSummary: '13 units rescued.',
        source: 'gemini',
        cached: false,
        generatedAt: new Date().toISOString(),
      }),
    });
    vi.stubGlobal('fetch', mockFetch);

    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: /AI Decision Brief/i }));
    expect(screen.getByText(/Supply Risk:/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Generate AI Decision Briefing/i }));
    await waitFor(() => {
      expect(screen.getByText('Gemini Risk: Facility A Medicine X')).toBeInTheDocument();
    });
    vi.unstubAllGlobals();
  });
});
