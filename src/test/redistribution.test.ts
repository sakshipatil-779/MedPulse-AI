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

  it('blocks cold-chain medicine transfer when recipient lacks cold-chain storage', () => {
    const noColdFacilities = DEFAULT_FACILITIES.map((f) =>
      f.facilityId === 'FAC-B' ? { ...f, coldChainCapable: false } : f
    );
    const proposals = generateRedistributionProposals(BASELINE_RECORDS, noColdFacilities, DEFAULT_MEDICINES);
    const coldChainToB = proposals.filter((p) => p.medicineId === 'MED-Y' && p.toFacilityId === 'FAC-B');
    expect(coldChainToB).toHaveLength(0);
  });
});

describe('useSupplyIntelligence Hook', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('reactively updates predictions and KPIs when scenario or stock changes', () => {
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(AppContextProvider, null, children);
    const { result } = renderHook(
      () => ({ ctx: useAppContext(), intel: useSupplyIntelligence() }),
      { wrapper }
    );

    expect(result.current.intel.kpis.criticalCount).toBeGreaterThan(0);
    act(() => {
      result.current.ctx.selectScenario('expiry-wave');
    });
    expect(result.current.ctx.scenarioId).toBe('expiry-wave');
    expect(result.current.intel.kpis.totalWastageUnits).toBeGreaterThan(0);
  });
});
