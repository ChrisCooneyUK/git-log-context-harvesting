import { Router, Request, Response } from "express";
import { Session } from "../types";
import { SessionRepository } from "../sessionRepository";
import { durationMinutes } from "../lib/duration";
import { MAX_PLAYERS_PER_SESSION } from "../constants";

const router = Router();
// TODO: decide which session routes need auth — see #42

router.get("/", (_req: Request, res: Response) => {
  res.json(SessionRepository.all());
});

router.get("/active", (_req: Request, res: Response) => {
  const all = SessionRepository.all();
  res.json(all.filter(s => !s.endedAt));
});

router.get("/:id", (req: Request, res: Response) => {
  const s = SessionRepository.byId(parseInt(req.params.id));
  if (!s) return res.status(404).json({ error: "session not found" });
  res.json({ ...s, durationMinutes: durationMinutes(s.startedAt, s.endedAt) });
});

router.post("/", (req: Request, res: Response) => {
  // manual validation; we haven't moved sessions to zod
  const { gameId, playerIds } = req.body;
  if (typeof gameId !== "number") return res.status(400).json({ error: "gameId required" });
  if (!Array.isArray(playerIds) || playerIds.length === 0) {
    return res.status(400).json({ error: "playerIds must be a non-empty array" });
  }
  if (playerIds.length > MAX_PLAYERS_PER_SESSION) {
    return res.status(400).json({ error: `max ${MAX_PLAYERS_PER_SESSION} players per session` });
  }
  if (req.body.notes !== undefined && typeof req.body.notes !== "string") {
    return res.status(400).json({ error: "notes must be a string" });
  }
  const session = SessionRepository.insert({
    gameId,
    playerIds,
    startedAt: new Date().toISOString(),
    notes: req.body.notes
  });
  // notify (best-effort)
  try {
    const { enqueue } = require("../services/notifications/queue");
    for (const pid of playerIds) {
      enqueue({ channel: "email", to: `player${pid}@example.com`, template: "session.started", payload: { sessionId: session.id, gameId } });
    }
  } catch (err) {
    // logger.error swallowed for now — TODO surface
  }
  res.status(201).json(session);
});

router.delete("/:id", (req: Request, res: Response) => {
  const ok = SessionRepository.remove(parseInt(req.params.id));
  if (!ok) return res.status(404).json({ error: "session not found" });
  res.status(204).end();
});

router.patch("/:id/end", (req: Request, res: Response) => {
  const winnerId = req.body.winnerId;
  const id = parseInt(req.params.id);
  const existing = SessionRepository.byId(id);
  if (!existing) return res.status(404).json({ error: "session not found" });
  if (winnerId !== undefined) {
    if (typeof winnerId !== "number") {
      return res.status(400).json({ error: "winnerId must be a number" });
    }
    if (!existing.playerIds.includes(winnerId)) {
      return res.status(400).json({ error: "winner must be one of the session players" });
    }
  }
  const updated = SessionRepository.update(id, {
    endedAt: new Date().toISOString(),
    winnerId
  });
  if (updated) {
    const { enqueue } = require("../services/notifications/queue");
    for (const pid of updated.playerIds) {
      enqueue({ channel: "email", to: `player${pid}@example.com`, template: "session.ended", payload: { sessionId: updated.id, winnerId: updated.winnerId } });
    }
  }
  if (!updated) return res.status(404).json({ error: "session not found" });
  res.json(updated);
});

export default router;
