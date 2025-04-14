const CACHE = new Map<string, { value: any; expires: number }>();
const TTL_MS = 60_000;

export function getCached<T>(key: string): T | undefined {
  const hit = CACHE.get(key);
  if (!hit) return undefined;
  if (hit.expires < Date.now()) {
    CACHE.delete(key);
    return undefined;
  }
  return hit.value as T;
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
