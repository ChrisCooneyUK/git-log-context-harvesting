type CacheEntry = { value: unknown; expires: number };
const CACHE = new Map<string, CacheEntry>();
let TTL_MS = parseInt(process.env.REC_CACHE_TTL_MS || "60000", 10);

export function setTtl(ms: number) { TTL_MS = ms; }

export function getCached<T>(key: string): T | undefined {
  const hit = CACHE.get(key);
  if (!hit) return undefined;
  if (hit.expires < Date.now()) {
    CACHE.delete(key);
    return undefined;
  }
  return hit.value as T;
}

export function getStats() {
  return { size: CACHE.size, ttlMs: TTL_MS };
}

export function setCached(key: string, value: any): void {
  CACHE.set(key, { value, expires: Date.now() + TTL_MS });
}

export function clearCache(): void {
  CACHE.clear();
}

export function cacheSize(): number {
  return CACHE.size;
}
