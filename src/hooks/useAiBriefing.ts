// ============================================================
// src/hooks/useAiBriefing.ts
// Custom React hook managing AI Decision Intelligence requests
// ============================================================
import { useCallback, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { fetchSupplyBriefing } from '@/services/apiService';
import type { AiDecisionBriefing } from '@/types';
import { useSupplyIntelligence } from './useSupplyIntelligence';

export function useAiBriefing() {
  const { language, records } = useAppContext();
  const { predictions, expiryRisks, proposals } = useSupplyIntelligence();
  const [briefing, setBriefing] = useState<AiDecisionBriefing | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateBriefing = useCallback(
    async (focusQuestion = '') => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await fetchSupplyBriefing({
          language,
          focusQuestion,
          predictions,
          expiryRisks,
          records,
          proposals,
        });
        setBriefing(result);
      } catch {
        setError('Unable to generate AI decision briefing right now. Please retry.');
      } finally {
        setIsLoading(false);
      }
    },
    [language, predictions, expiryRisks, records, proposals]
  );

  return { briefing, isLoading, error, generateBriefing };
}
