import { Router, Request, Response } from "express";
import { recommend } from "../services/recommender";

const router = Router();

router.get("/:playerId", (req: Request, res: Response) => {
  const playerId = parseInt(req.params.playerId);
  if (Number.isNaN(playerId)) return res.status(400).json({ error: "bad playerId" });
  res.json(recommend(playerId));
});

export default router;
