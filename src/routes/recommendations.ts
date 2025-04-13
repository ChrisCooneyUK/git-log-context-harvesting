import { Router, Request, Response } from "express";
import { recommend } from "../services/recommender";
import { invalidateAll } from "../services/recommender.cache";

const router = Router();

router.get("/:playerId", (req: Request, res: Response) => {
  const playerId = parseInt(req.params.playerId);
  if (Number.isNaN(playerId)) return res.status(400).json({ error: "bad playerId" });
  res.json(recommend(playerId));
});

router.delete("/cache", (_req: Request, res: Response) => {
  invalidateAll();
  res.status(204).end();
});

export default router;
