import { Request, Response, NextFunction } from "express";
import { randomUUID } from "node:crypto";

export function requestId(req: Request, res: Response, next: NextFunction) {
  const incoming = req.header("X-Request-Id");
  const id = incoming || randomUUID();
  (req as any).requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
}
