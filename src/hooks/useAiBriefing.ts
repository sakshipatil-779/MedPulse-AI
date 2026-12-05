// ============================================================
// src/hooks/useAiBriefing.ts
// Custom React hook managing server-side AI Decision Intelligence
// ============================================================
import { useCallback, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { fetchSupplyBriefing } from '@/services/apiService';
import type { AiDecisionBriefing } from '@/types';
import { useSupplyIntelligence } from './useSupplyIntelligence';

/** Manages AI briefing requests with instant local baseline fallback. */
export function useAiBriefing() {
  const { language, records } = useAppContext();
  const { predictions, expiryRisks, proposals, baselineBriefing } = useSupplyIntelligence();
  const [remoteBriefing, setRemoteBriefing] = useState<AiDecisionBriefing | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generateBriefing = useCallback(async (focusQuestion = '') => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchSupplyBriefing({ language, focusQuestion, predictions, expiryRisks, records, proposals });
      setRemoteBriefing(result);
    } catch {
      setError('Live AI gateway unreachable; displaying deterministic local decision synthesis.');
    } finally {
      setIsLoading(false);
    }
  }, [language, predictions, expiryRisks, records, proposals]);
  return { briefing: remoteBriefing ?? baselineBriefing, isRemote: remoteBriefing !== null, isLoading, error, generateBriefing };
}
