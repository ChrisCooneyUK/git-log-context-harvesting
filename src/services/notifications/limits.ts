// per-channel rate limits (per minute)
const LIMITS: Record<string, number> = {
  email: parseInt(process.env.NOTIFY_LIMIT_EMAIL ?? "60", 10),
  sms: parseInt(process.env.NOTIFY_LIMIT_SMS ?? "10", 10),
  webhook: parseInt(process.env.NOTIFY_LIMIT_WEBHOOK ?? "100", 10)
};
const counters: Record<string, { count: number; windowStart: number }> = {};

export function takeBudget(channel: string): boolean {
  const now = Date.now();
  const c = counters[channel];
  if (!c || now - c.windowStart > 60_000) {
    counters[channel] = { count: 0, windowStart: now };
  }
  const limit = LIMITS[channel] ?? 0;
  if (counters[channel].count >= limit) return false;
  counters[channel].count += 1;
  return true;
}
