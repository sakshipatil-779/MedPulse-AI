// ============================================================
// server/cache.ts
// In-memory SHA-256 hash-keyed LRU response cache (100 entries)
// Per EFFICIENCY.md: sub-10ms repeat responses, zero redundant LLM calls
// ============================================================
import { createHash } from 'node:crypto';

export interface CacheEntry<T = unknown> {
  data: T;
  cachedAt: number;
}

const MAX_CACHE_ENTRIES = 100;
const insightCache = new Map<string, CacheEntry>();

export function hashPayload(obj: unknown): string {
  return createHash('sha256').update(JSON.stringify(obj)).digest('hex').slice(0, 16);
}

export function getCachedInsight<T>(key: string): T | null {
  const entry = insightCache.get(key);
  if (!entry) return null;
  // Refresh LRU recency by reinserting at tail
  insightCache.delete(key);
  insightCache.set(key, entry);
  return entry.data as T;
}

export function setCachedInsight<T>(key: string, data: T): void {
  if (insightCache.has(key)) {
    insightCache.delete(key);
  } else if (insightCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = insightCache.keys().next().value;
    if (oldestKey !== undefined) insightCache.delete(oldestKey);
  }
  insightCache.set(key, { data, cachedAt: Date.now() });
}

export function clearInsightCache(): void {
  insightCache.clear();
}
