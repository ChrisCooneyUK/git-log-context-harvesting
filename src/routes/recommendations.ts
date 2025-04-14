import { Router, Request, Response } from "express";
import { recommend } from "../services/recommender";
import { clearCache, getStats } from "../services/recommender.cache";

const router = Router();

router.get("/:playerId", (req: Request, res: Response) => {
  const playerId = parseInt(req.params.playerId);
  if (Number.isNaN(playerId)) return res.status(400).json({ error: "bad playerId" });
  res.json(recommend(playerId));
});

router.get("/_debug/cache", (_req: Request, res: Response) => {
  res.json(getStats());
});

router.delete("/cache", (_req: Request, res: Response) => {
  clearCache();
  res.status(204).end();
});

export default router;
