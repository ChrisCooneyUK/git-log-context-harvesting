import { Request, Response, NextFunction } from "express";
import { randomUUID } from "node:crypto";

export function requestId(req: Request, _res: Response, next: NextFunction) {
  (req as any).requestId = randomUUID();
  next();
}
