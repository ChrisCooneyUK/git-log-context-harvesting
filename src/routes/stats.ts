import { Router, Request, Response } from "express";
import { loadGames } from "../gameStore";
import { SessionRepository } from "../sessionRepository";
import { playerStore } from "../playerStore";
import * as cache from "../services/statsCache";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  const cached = cache.get("summary");
  if (cached) return res.json(cached);
  const games = loadGames();
  const sessions = SessionRepository.all();
  const summary = {
    games: games.length,
    players: playerStore.list().length,
    sessions: sessions.length,
    activeSessions: sessions.filter(s => !s.endedAt).length,
    completedSessions: sessions.filter(s => s.endedAt).length
  };
  cache.set("summary", summary);
  res.json(summary);
});

router.get("/by-game", (_req: Request, res: Response) => {
  const cached = cache.get("by-game");
  if (cached) return res.json(cached);
  const games = loadGames();
  const sessions = SessionRepository.all();
  const counts = games.map(g => ({
    gameId: g.id,
    name: g.name,
    sessions: sessions.filter(s => s.gameId === g.id).length
  }));
  cache.set("by-game", counts);
  res.json(counts);
});

router.post("/refresh", (_req: Request, res: Response) => {
  cache.clear();
  res.status(204).end();
});

export default router;
