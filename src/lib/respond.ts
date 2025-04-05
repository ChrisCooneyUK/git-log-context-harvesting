import { Response } from "express";
import { StatusCodes } from "http-status-codes";

export function notFound(res: Response, what: string) {
  return res.status(StatusCodes.NOT_FOUND).json({ error: `${what} not found` });
}

export function badRequest(res: Response, msg: string) {
  return res.status(StatusCodes.BAD_REQUEST).json({ error: msg });
}
