import { Router, Request, Response } from "express";
import { SessionRepository } from "../sessionRepository";
import { durationMinutes } from "../lib/duration";
import { startSession } from "../useCases/startSession";
import { endSession } from "../useCases/endSession";
import { listActiveSessions } from "../useCases/listActiveSessions";
import { requireAuth } from "../middleware/auth";
import { idempotency } from "../middleware/idempotency";

const router = Router();
// TODO: also require auth on POST? leaving open for the signup wizard for now

router.get("/", (req: Request, res: Response) => {
  let sessions = SessionRepository.all();
  if (req.query.gameId) {
    const gameId = parseInt(req.query.gameId as string);
    sessions = sessions.filter(s => s.gameId === gameId);
  }
  res.json(sessions);
});

router.get("/active", (_req: Request, res: Response) => {
  res.json(listActiveSessions());
});

router.get("/:id", (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "invalid id" });
  const s = SessionRepository.byId(id);
  if (!s) return res.status(404).json({ error: "session not found" });
  res.json({ ...s, durationMinutes: durationMinutes(s.startedAt, s.endedAt) });
});

router.post("/", idempotency, (req: Request, res: Response) => {
  const result = startSession({ gameId: req.body.gameId, playerIds: req.body.playerIds, notes: req.body.notes });
  if (!result.ok) return res.status(400).json({ error: result.error });
  res.status(201).json(result.session);
});

router.delete("/:id", requireAuth, (req: Request, res: Response) => {
  const ok = SessionRepository.remove(parseInt(req.params.id));
  if (!ok) return res.status(404).json({ error: "session not found" });
  res.status(204).end();
});

router.patch("/:id/end", (req: Request, res: Response) => {
  const result = endSession(parseInt(req.params.id), req.body.winnerId);
  if (!result.ok) return res.status(result.status).json({ error: result.error });
  res.json(result.session);
});

export default router;
