import { Router, Request, Response } from "express";
import { loadGames } from "../gameStore";
import { SessionRepository } from "../sessionRepository";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  const games = loadGames();
  const sessions = SessionRepository.all();
  res.json({
    games: games.length,
    sessions: sessions.length,
    activeSessions: sessions.filter(s => !s.endedAt).length
  });
});

export default router;
