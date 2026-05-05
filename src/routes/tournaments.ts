import { Router, Request, Response } from "express";
import { readTournaments, writeTournaments, findById } from "../tournamentStore";
import { Tournament } from "../types";
import { standings } from "../services/tournamentStandings";
import { parseId } from "../lib/parseId";
import { createTournamentSchema } from "../schemas/tournament";
import { MAX_TOURNAMENT_SESSIONS } from "../constants";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  res.json(readTournaments());
});

router.get("/:id", (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: "invalid id" });
  const t = findById(id);
  if (!t) return res.status(404).json({ error: "tournament not found" });
  res.json(t);
});

router.post("/", (req: Request, res: Response) => {
  const parsed = createTournamentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const all = readTournaments();
  const tournament: Tournament = {
    id: all.length + 1,
    name: parsed.data.name,
    createdAt: new Date().toISOString(),
    sessionIds: []
  };
  all.push(tournament);
  writeTournaments(all);
  res.status(201).json(tournament);
});

router.get("/:id/standings", (req: Request, res: Response) => {
  const t = findById(parseInt(req.params.id));
  if (!t) return res.status(404).json({ error: "tournament not found" });
  res.json(standings(t.id));
});

router.post("/:id/sessions/:sessionId", (req: Request, res: Response) => {
  const all = readTournaments();
  const t = all.find(x => x.id === parseInt(req.params.id));
  if (!t) return res.status(404).json({ error: "tournament not found" });
  const sessionId = parseInt(req.params.sessionId);
  if (t.sessionIds.includes(sessionId)) {
    return res.status(409).json({ error: "session already attached" });
  }
  if (t.sessionIds.length >= MAX_TOURNAMENT_SESSIONS) {
    return res.status(400).json({ error: `tournament full (max ${MAX_TOURNAMENT_SESSIONS})` });
  }
  t.sessionIds.push(sessionId);
  writeTournaments(all);
  res.status(204).end();
});

router.delete("/:id/sessions/:sessionId", (req: Request, res: Response) => {
  const all = readTournaments();
  const t = all.find(x => x.id === parseInt(req.params.id));
  if (!t) return res.status(404).json({ error: "tournament not found" });
  const sessionId = parseInt(req.params.sessionId);
  const before = t.sessionIds.length;
  t.sessionIds = t.sessionIds.filter(s => s !== sessionId);
  if (t.sessionIds.length === before) return res.status(404).json({ error: "session not attached" });
  writeTournaments(all);
  res.status(204).end();
});

export default router;
