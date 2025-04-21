import { Request, Response, NextFunction } from "express";
import { verify, JwtPayload } from "../services/auth";

export interface AuthedRequest extends Request {
  user?: JwtPayload;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "missing bearer token" });
  }
  const token = header.slice(7);
  const payload = verify(token);
  if (!payload) return res.status(401).json({ error: "invalid token" });
  req.user = payload;
  next();
}

export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (req.user?.role !== "admin") return res.status(403).json({ error: "admin only" });
  next();
}

// inline variant for routes that opt out of middleware composition
export function requireAdminInline(req: AuthedRequest, res: Response): boolean {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    res.status(401).end();
    return false;
  }
  const { verify } = require("../services/auth");
  const payload = verify(auth.slice(7));
  if (!payload || payload.role !== "admin") {
    res.status(403).end();
    return false;
  }
  req.user = payload;
  return true;
}
