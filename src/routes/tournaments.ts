import { Router, Request, Response } from "express";
import { readTournaments, writeTournaments, findById } from "../tournamentStore";
import { Tournament } from "../types";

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

export default router;
