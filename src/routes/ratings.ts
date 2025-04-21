import { Router, Request, Response } from "express";
import { Rating } from "../types";
import { loadRatings as load, saveRatings as save } from "../lib/ratingsData";
import { clearCache } from "../services/recommender.cache";
import { requireAuth } from "../middleware/auth";

const router = Router({ mergeParams: true });

router.get("/", (req: Request, res: Response) => {
  const gameId = parseInt(req.params.gameId);
  res.json(load().filter(r => r.gameId === gameId));
});

router.post("/", requireAuth, (req: Request, res: Response) => {
  const gameId = parseInt(req.params.gameId);
  const { playerId, score } = req.body;
  if (typeof playerId !== "number") {
    return res.status(400).json({ error: "playerId required" });
  }
  if (typeof score !== "number" || score < 1 || score > 10) {
    return res.status(400).json({ error: "score must be 1-10" });
  }
  const all = load();
  const rating: Rating = {
    id: all.length + 1,
    gameId,
    playerId,
    score,
    createdAt: new Date().toISOString()
  };
  all.push(rating);
  save(all);
  clearCache();
  res.status(201).json(rating);
});

export default router;
