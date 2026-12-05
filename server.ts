// ============================================================
// server.ts
// Express 5 backend gateway entry point
// ============================================================
import 'dotenv/config';
import express, { type Express } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { dynamicCors, safeErrorHandler, securityHelmet } from './server/middleware';
import { registerRoutes } from './server/routes';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** Creates and configures the hardened Express 5 application. */
export function createApp(): Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(securityHelmet);
  app.use(dynamicCors);
  app.use(express.json({ limit: '15kb' }));
  registerRoutes(app, __dirname);
  app.use(safeErrorHandler);
  return app;
}

if (process.env.VITEST !== 'true') {
  const port = Number(process.env.PORT ?? 3001);
  createApp().listen(port, () => {
    console.log(`MedPulse AI gateway listening on http://localhost:${port}`);
  });
}
