import { Router, Request, Response } from "express";
import { Rating } from "../types";
import { loadRatings as load, saveRatings as save } from "../lib/ratingsData";
import { invalidateAll } from "../services/recommender.cache";

const router = Router({ mergeParams: true });

router.get("/", (req: Request, res: Response) => {
  const gameId = parseInt(req.params.gameId);
  res.json(load().filter(r => r.gameId === gameId));
});

router.post("/", (req: Request, res: Response) => {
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
  invalidateAll();
  res.status(201).json(rating);
});

export default router;
