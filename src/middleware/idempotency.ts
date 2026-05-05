import { Request, Response, NextFunction } from "express";

// Tracks Idempotency-Key headers per route. In-memory only — fine for a
// single-instance demo, would need redis if we ever ran more than one.
const TTL_MS = 60 * 60 * 1000;
const seen = new Map<string, { status: number; body: unknown; at: number }>();

function sweep() {
  const cutoff = Date.now() - TTL_MS;
  for (const [k, v] of seen) if (v.at < cutoff) seen.delete(k);
}

export function idempotency(req: Request, res: Response, next: NextFunction) {
  const key = req.header("Idempotency-Key");
  if (!key || req.method === "GET") return next();

  if (seen.size > 1000) sweep();

  const cacheKey = `${req.method}:${req.originalUrl}:${key}`;
  const hit = seen.get(cacheKey);
  if (hit && Date.now() - hit.at < TTL_MS) {
    res.status(hit.status).json(hit.body);
    return;
  }

  const origJson = res.json.bind(res);
  res.json = (body: unknown) => {
    seen.set(cacheKey, { status: res.statusCode, body, at: Date.now() });
    return origJson(body);
  };
  next();
}
