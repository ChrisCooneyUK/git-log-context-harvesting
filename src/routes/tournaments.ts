import { Router, Request, Response } from "express";
import { readTournaments, writeTournaments, findById } from "../tournamentStore";
import { Tournament } from "../types";
import { standings } from "../services/tournamentStandings";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  res.json(readTournaments());
});

router.get("/:id", (req: Request, res: Response) => {
  const t = findById(parseInt(req.params.id));
  if (!t) return res.status(404).json({ error: "tournament not found" });
  res.json(t);
});

router.post("/", (req: Request, res: Response) => {
  if (!req.body.name || typeof req.body.name !== "string") {
    return res.status(400).json({ error: "name is required" });
  }
  if (req.body.name.length > 80) {
    return res.status(400).json({ error: "name too long (max 80)" });
  }
  const all = readTournaments();
  const tournament: Tournament = {
    id: all.length + 1,
    name: req.body.name,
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
  if (!t.sessionIds.includes(sessionId)) t.sessionIds.push(sessionId);
  writeTournaments(all);
  res.status(204).end();
});

export default router;
