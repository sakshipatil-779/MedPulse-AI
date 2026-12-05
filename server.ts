// ============================================================
// server.ts
// Express 5 backend gateway (<= 95 lines)
// Per ARCHITECTURE: zero-trust perimeter, SHA-256 LRU cache, *splat SPA
// ============================================================
import 'dotenv/config';
import express, { type Express, type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateSupplyBriefing } from './server/aiService';
import { getCachedInsight, hashPayload, setCachedInsight } from './server/cache';
import { aiRateLimiter, dynamicCors, safeErrorHandler, securityHelmet } from './server/middleware';
import { validateSupplyRequest } from './server/validators';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp(): Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(securityHelmet);
  app.use(dynamicCors);
  app.use(express.json({ limit: '15kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok', service: 'medpulse-ai-gateway', timestamp: new Date().toISOString() });
  });

  app.post('/api/supply-insights', aiRateLimiter, async (req: Request, res: Response) => {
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
    const responseBody = { ...briefing, cached: false, generatedAt: new Date().toISOString() };
    setCachedInsight(cacheKey, responseBody);
    res.status(200).json(responseBody);
  });

  const distPath = path.join(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*splat', (_req: Request, res: Response) => {
    res.sendFile(path.join(distPath, 'index.html'), (err) => {
      if (err) res.status(200).send('MedPulse AI backend running. Run npm run build for SPA.');
    });
  });

  app.use(safeErrorHandler);
  return app;
}

if (process.env.VITEST !== 'true') {
  const port = Number(process.env.PORT ?? 3001);
  const app = createApp();
  app.listen(port, () => {
    console.log(`MedPulse AI gateway listening on http://localhost:${port}`);
  });
}
