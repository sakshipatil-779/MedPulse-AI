// ============================================================
// src/test/api.test.ts
// Tier 5: Express 5 HTTP API, strict validation, SHA-256 cache & security
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp } from '../../server';
import { clearInsightCache } from '../../server/cache';

let server: Server;
let baseUrl = '';

const VALID_PAYLOAD = {
  language: 'en',
  focusQuestion: 'Why is Facility A short on Medicine X?',
  items: [
    {
      facilityName: 'Facility A (Metro General)',
      medicineName: 'Medicine X',
      stockUnits: 5,
      dailyConsumption: 1.25,
      daysUntilStockout: 4,
      daysUntilExpiry: 45,
      projectedWastageUnits: 0,
    },
    {
      facilityName: 'Facility B (North Clinic)',
      medicineName: 'Medicine X',
      stockUnits: 100,
      dailyConsumption: 2.0,
      daysUntilStockout: 50,
      daysUntilExpiry: 18,
      projectedWastageUnits: 64,
    },
  ],
  proposals: [
    {
      fromFacilityName: 'Facility B (North Clinic)',
      toFacilityName: 'Facility A (Metro General)',
      medicineName: 'Medicine X',
      transferUnits: 13,
      expiryUnitsSaved: 13,
    },
  ],
};

describe('Express 5 API Gateway & Security Controls', () => {
  beforeAll(async () => {
    clearInsightCache();
    const app = createApp();
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it('GET /api/health returns 200 ok with Helmet CSP & security headers', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
    const json = (await res.json()) as { status: string; service: string };
    expect(json.status).toBe('ok');
  });

  it('POST /api/supply-insights serves briefing and caches repeat payload', async () => {
    const first = await fetch(`${baseUrl}/api/supply-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_PAYLOAD),
    });
    expect(first.status).toBe(200);
    const firstJson = (await first.json()) as { cached: boolean; headline: string };
    expect(firstJson.cached).toBe(false);
    expect(firstJson.headline).toContain('Facility A');

    const second = await fetch(`${baseUrl}/api/supply-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_PAYLOAD),
    });
    const secondJson = (await second.json()) as { cached: boolean };
    expect(secondJson.cached).toBe(true);
  });

  it('rejects invalid languages, negative stock, and malformed JSON with HTTP 400', async () => {
    const badLang = await fetch(`${baseUrl}/api/supply-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...VALID_PAYLOAD, language: 'xx' }),
    });
    expect(badLang.status).toBe(400);

    const negStock = await fetch(`${baseUrl}/api/supply-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: 'en', items: [{ ...VALID_PAYLOAD.items[0], stockUnits: -10 }] }),
    });
    expect(negStock.status).toBe(400);

    const malformedJson = await fetch(`${baseUrl}/api/supply-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    });
    expect(malformedJson.status).toBe(400);
  });

  it('GET unknown route uses Express 5 *splat fallback safely', async () => {
    const res = await fetch(`${baseUrl}/non-existent-route`);
    expect(res.status).toBe(200);
  });
});
