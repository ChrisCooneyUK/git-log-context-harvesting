// per-channel rate limits (per minute)
const LIMITS: Record<string, number> = { email: 60, sms: 10, webhook: 100 };
const counters: Record<string, { count: number; windowStart: number }> = {};

export function takeBudget(channel: string): boolean {
  const now = Date.now();
  if (!counters[channel] || now - counters[channel].windowStart > 60_000) {
    counters[channel] = { count: 0, windowStart: now };
  }
  if (counters[channel].count >= (LIMITS[channel] ?? 0)) return false;
  counters[channel].count++;
  return true;
}
