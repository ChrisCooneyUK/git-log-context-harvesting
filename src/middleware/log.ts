import { Request, Response, NextFunction } from "express";
import * as logger from "../logger";

export function logRequest(req: Request, _res: Response, next: NextFunction) {
  logger.info(req.method, req.path, (req as any).requestId);
  next();
}
