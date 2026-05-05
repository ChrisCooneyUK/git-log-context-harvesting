// Naive in-memory cache. We're file-backed so reads are cheap, but stats
// route is hit by a dashboard. Revisit if data ever moves to a real db.
const TTL_MS = 30_000;

interface Entry<T> {
  at: number;
  value: T;
}

const store = new Map<string, Entry<unknown>>();

export function get<T>(key: string): T | undefined {
  const e = store.get(key) as Entry<T> | undefined;
  if (!e) return undefined;
  if (Date.now() - e.at > TTL_MS) {
    store.delete(key);
    return undefined;
  }
  return e.value;
}

export function set<T>(key: string, value: T): void {
  store.set(key, { at: Date.now(), value });
}

export function clear(): void {
  store.clear();
}
