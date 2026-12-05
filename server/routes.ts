// ============================================================
// server/routes.ts
// Express 5 API routes & static SPA mounting (<= 25 lines per handler)
// ============================================================
import express, { type Express, type Request, type Response } from 'express';
import path from 'node:path';
import { generateSupplyBriefing } from './aiService';
import { getCachedInsight, hashPayload, setCachedInsight } from './cache';
import { aiRateLimiter } from './middleware';
import { validateSupplyRequest } from './validators';

async function handleSupplyInsights(req: Request, res: Response): Promise<void> {
  const validated = validateSupplyRequest(req.body);
  if (!validated) {
    res.status(400).json({ error: 'Invalid supply telemetry payload.' });
    return;
  }
  const cacheKey = hashPayload(validated);
  const cached = getCachedInsight<Record<string, unknown>>(cacheKey);
  if (cached) {
    res.status(200).json({ ...cached, cached: true });
    return;
  }
  const briefing = await generateSupplyBriefing(validated);
  const body = { ...briefing, cached: false, generatedAt: new Date().toISOString() };
  setCachedInsight(cacheKey, body);
  res.status(200).json(body);
}

/** Registers health, AI decision briefing, and Express 5 *splat SPA routes. */
export function registerRoutes(app: Express, rootDir: string): void {
  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok', service: 'medpulse-ai-gateway', timestamp: new Date().toISOString() });
  });
  app.post('/api/supply-insights', aiRateLimiter, handleSupplyInsights);
  const distPath = path.join(rootDir, 'dist');
  app.use(express.static(distPath));
  app.get('*splat', (_req: Request, res: Response) => {
    res.sendFile(path.join(distPath, 'index.html'), (err) => {
      if (err) res.status(200).send('MedPulse AI backend running. Run npm run build for SPA.');
    });
  });
}
