// ============================================================
// server/aiService.ts
// Server-side Gemini execution with deterministic decision-intelligence fallback
// Per SECURITY.md: API key isolated on server; regex JSON extraction
// ============================================================
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { ValidatedSupplyRequest } from './validators';

export interface ServerBriefingPayload {
  headline: string;
  rootCauseAnalysis: string;
  affectedFacilities: string[];
  recommendedActions: string[];
  projectedImpactSummary: string;
  source: 'gemini' | 'heuristic';
}

const LANG_NAMES: Record<string, string> = {
  en: 'English',
  ar: 'Arabic',
  es: 'Spanish',
  fr: 'French',
  hi: 'Hindi',
};

function buildHeuristicBriefing(req: ValidatedSupplyRequest): ServerBriefingPayload {
  const critical = [...req.items].sort((a, b) => a.daysUntilStockout - b.daysUntilStockout)[0];
  const wastageTotal = req.items.reduce((sum, i) => sum + i.projectedWastageUnits, 0);
  const topProposal = req.proposals[0];
  const affected = Array.from(new Set(req.items.filter((i) => i.daysUntilStockout <= 7).map((i) => i.facilityName)));
  const headline = req.language === 'ar'
    ? `تنبيه إمداد: ${critical.facilityName} يواجه نفاد ${critical.medicineName} خلال ${critical.daysUntilStockout} أيام`
    : `Supply Risk: ${critical.facilityName} faces ${critical.medicineName} stockout in ${critical.daysUntilStockout} days`;
  const rootCause = topProposal
    ? `${critical.facilityName} is depleting ${critical.medicineName} at ${critical.dailyConsumption}/day (${critical.stockUnits}u left), while ${topProposal.fromFacilityName} holds expiring surplus (${wastageTotal}u wastage risk).`
    : `${critical.facilityName} holds ${critical.stockUnits}u of ${critical.medicineName}, covering ${critical.daysUntilStockout}d at ${critical.dailyConsumption}/day.`;
  const actions = req.proposals.slice(0, 3).map(
    (p) => `Transfer ${p.transferUnits}u of ${p.medicineName} from ${p.fromFacilityName} to ${p.toFacilityName} (saves ${p.expiryUnitsSaved}u from expiry).`
  );
  if (actions.length === 0) actions.push(`Trigger replenishment for ${critical.medicineName} at ${critical.facilityName}.`);
  const savedUnits = req.proposals.reduce((sum, p) => sum + p.expiryUnitsSaved, 0);
  return {
    headline,
    rootCauseAnalysis: rootCause,
    affectedFacilities: affected.length > 0 ? affected : [critical.facilityName],
    recommendedActions: actions,
    projectedImpactSummary: `${req.proposals.length} transfer(s) identified, rescuing ${savedUnits} expiring unit(s).`,
    source: 'heuristic',
  };
}

function buildGeminiPrompt(req: ValidatedSupplyRequest): string {
  const targetLang = LANG_NAMES[req.language] ?? 'English';
  const focus = req.focusQuestion ? `Operator question: "${req.focusQuestion}"` : '';
  return [
    `You are MedPulse AI, a clinical healthcare supply-chain intelligence engine. Respond ONLY with valid JSON in ${targetLang}.`,
    `Inventory telemetry: ${JSON.stringify(req.items)}`,
    `Calculated transfers: ${JSON.stringify(req.proposals)}`,
    focus,
    'Return JSON matching exactly: {"headline": string, "rootCauseAnalysis": string, "affectedFacilities": string[], "recommendedActions": string[], "projectedImpactSummary": string}',
  ].join('\n');
}

export async function generateSupplyBriefing(req: ValidatedSupplyRequest): Promise<ServerBriefingPayload> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey && apiKey !== 'your_gemini_api_key_here') {
    try {
      const client = new GoogleGenerativeAI(apiKey);
      const model = client.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const result = await model.generateContent(buildGeminiPrompt(req));
      const raw = result.response.text();
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]) as Omit<ServerBriefingPayload, 'source'>;
        if (typeof parsed.headline === 'string' && Array.isArray(parsed.recommendedActions)) {
          return { ...parsed, source: 'gemini' };
        }
      }
    } catch (err) {
      console.error('[AI GATEWAY LOG] Gemini fallback triggered:', err);
    }
  }
  return buildHeuristicBriefing(req);
}
