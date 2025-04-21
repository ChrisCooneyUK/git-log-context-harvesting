import { Request, Response, NextFunction } from "express";

// in-memory only — fine while we run a single instance, swap for redis later
const attempts: Record<string, { count: number; first: number }> = {};
const WINDOW = 60_000;
const MAX = 5;

export function loginThrottle(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || "unknown";
  const now = Date.now();
  const cur = attempts[ip];
  if (!cur || now - cur.first > WINDOW) {
    attempts[ip] = { count: 1, first: now };
    return next();
  }
  cur.count++;
  if (cur.count > MAX) return res.status(429).json({ error: "too many attempts" });
  next();
}
