// ============================================================
// src/test/redistribution.test.ts
// Tier 2: Redistribution matcher constraints & React hook state tests
// ============================================================
import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { AppContextProvider, useAppContext } from '@/context/AppContext';
import { useSupplyIntelligence } from '@/hooks/useSupplyIntelligence';
import { BASELINE_RECORDS, DEFAULT_FACILITIES, DEFAULT_MEDICINES } from '@/lib/constants';
import { generateRedistributionProposals } from '@/lib/supplyCompute';

describe('Redistribution Matcher Engine', () => {
  it('matches Facility B surplus Medicine X to Facility A deficit on baseline scenario', () => {
    const proposals = generateRedistributionProposals(BASELINE_RECORDS, DEFAULT_FACILITIES, DEFAULT_MEDICINES);
    const medXToA = proposals.find(
      (p) => p.medicineId === 'MED-X' && p.fromFacilityId === 'FAC-B' && p.toFacilityId === 'FAC-A'
    );
    expect(medXToA).toBeDefined();
    expect(medXToA?.transferUnits).toBeGreaterThan(0);
    expect(medXToA?.expiryUnitsSaved).toBeGreaterThan(0);
    expect(medXToA?.recipientDaysAfter).toBeGreaterThan(medXToA?.recipientDaysBefore ?? 0);
  });

  it('enforces configurable distance, transit time, and cold-chain fleet constraints', () => {
    const tightDistance = generateRedistributionProposals(BASELINE_RECORDS, DEFAULT_FACILITIES, DEFAULT_MEDICINES, {
      maxDistanceKm: 10,
      maxTransitHours: 6,
      coldChainFleetAvailable: true,
    });
    expect(tightDistance).toHaveLength(0);

    const noColdFleet = generateRedistributionProposals(BASELINE_RECORDS, DEFAULT_FACILITIES, DEFAULT_MEDICINES, {
      maxDistanceKm: 150,
      maxTransitHours: 6,
      coldChainFleetAvailable: false,
    });
    expect(noColdFleet.filter((p) => p.medicineId === 'MED-Y')).toHaveLength(0);
  });

  it('caps transfer units so transferred stock is consumed before donor batch expiry', () => {
    const shortExpiry = BASELINE_RECORDS.map((r) =>
      r.recordId === 'REC-B-X' ? { ...r, daysUntilExpiry: 4 } : r
    );
    const proposals = generateRedistributionProposals(shortExpiry, DEFAULT_FACILITIES, DEFAULT_MEDICINES);
    const medXToA = proposals.find((p) => p.medicineId === 'MED-X' && p.toFacilityId === 'FAC-A');
    expect(medXToA?.transferUnits).toBeLessThanOrEqual(5);
  });
});

describe('useSupplyIntelligence Hook', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('reactively updates predictions, constraints, and KPIs', () => {
    const wrapper = ({ children }: { children: ReactNode }) => createElement(AppContextProvider, null, children);
    const { result } = renderHook(() => ({ ctx: useAppContext(), intel: useSupplyIntelligence() }), { wrapper });
    expect(result.current.intel.kpis.criticalCount).toBeGreaterThan(0);
    act(() => {
      result.current.ctx.selectScenario('expiry-wave');
    });
    expect(result.current.ctx.scenarioId).toBe('expiry-wave');
    act(() => {
      result.current.ctx.updateTransportConstraints({ maxDistanceKm: 10 });
    });
    expect(result.current.intel.proposals).toHaveLength(0);
  });
});
