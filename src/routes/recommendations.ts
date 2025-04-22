import { Router, Request, Response } from "express";
import { recommend } from "../services/recommender";
import { clearCache, getStats } from "../services/recommender.cache";

const ENABLED = process.env.RECOMMENDATIONS !== "off";

const router = Router();

router.get("/:playerId", (req: Request, res: Response) => {
  if (!ENABLED) return res.status(503).json({ error: "recommendations disabled" });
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
